const db = require("../../database/db");

// ----------------------
// Save bill master
// ----------------------
const saveBill = (bill, callback) => {
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const {
        paymentMode,
        customerName,
        customerMobile,
        gstIncluded,
        totalItems,
        subtotal,
        totalDiscount,
        extraDiscount,
        netAmount
    } = bill;

    const sql = `
        INSERT INTO bills 
        (payment_mode, customer_name, customer_mobile, gst_included, total_items, subtotal, total_discount, extra_discount, net_amount, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
        paymentMode,
        customerName,
        customerMobile,
        gstIncluded,
        totalItems,
        subtotal,
        totalDiscount,
        extraDiscount,
        netAmount,
        createdAt,
        updatedAt
    ];

    db.run(sql, params, function (err) {
        if (err) return callback(err);
        callback(null, this.lastID);
    });
};

// ----------------------
// Check stock before reducing
// ----------------------
const checkStock = (item, callback) => {
    // Skip stock check for new items
    if (item.isNew) {
        return callback(null, { adjustedQty: item.qty });
    }

    let qty = item.qty;
    if (item.unit === "g" || item.unit === "ml") {
        qty = qty / 1000; // convert g/ml to kg/l
    }

    const sql = `SELECT stock FROM items WHERE id = ?`;
    db.get(sql, [item.id], (err, row) => {
        if (err) return callback(err);

        // If item not found in DB, just treat it as new (skip stock)
        if (!row) {
            return callback(null, { adjustedQty: item.qty });
        }

        let availableStock = row.stock || 0;

        // If not enough stock, return available stock
        if (availableStock < qty) {
            return callback(null, { adjustedQty: availableStock });
        }

        callback(null, { adjustedQty: qty });
    });
};




const reduceStock = (itemId, qty, unit, isNew = false, callback = () => { }) => {
    // Skip reducing stock for new items
    if (isNew || !itemId) return callback(null);

    if (unit === "g" || unit === "ml") {
        qty = qty / 1000;
    }

    const sql = `
        UPDATE items
        SET stock = CASE
            WHEN stock < ? THEN 0
            ELSE stock - ?
        END
        WHERE id = ?
    `;

    db.run(sql, [qty, qty, itemId], function (err) {
        if (err) return callback(err);
        callback(null);
    });
};



// ----------------------
// Save bill items with stock check
// ----------------------
const saveBillItems = (billId, items, callback = () => {}) => {
    if (!items || items.length === 0) return callback(new Error("No items to save"));

    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
    const stmt = db.prepare(`
        INSERT INTO bill_items 
        (bill_id, item_id, code, name, qty, unit, rate, discount, total, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let processed = 0;
    let itemErrors = [];

    items.forEach(it => {
        const total = Number(it.total) || 0;
        stmt.run(
            [
                billId,
                it.id || null,
                it.code || "",
                it.name,
                it.qty,
                it.unit,
                Number(it.rate) || 0,
                Number(it.discount) || 0,
                total,
                createdAt,
                updatedAt
            ],
            (err) => {
                if (err) itemErrors.push(err);

                // Always increment processed and call callback when done
                const finishOne = () => {
                    processed++;
                    if (processed === items.length) {
                        stmt.finalize(() => {
                            // Send null if no errors, else send first error like first working code
                            callback(itemErrors.length ? itemErrors[0] : null);
                        });
                    }
                };

                if (it.id) {
                    reduceStock(it.id, it.qty, it.unit, it.isNew || false, (stockErr) => {
                        if (stockErr) itemErrors.push(stockErr);
                        finishOne();
                    });
                } else {
                    finishOne();
                }
            }
        );
    });
};


// ----------------------
// Save full bill with stock check first
// ----------------------
const saveFullBill = (bill, items, callback) => {
    if (!items || items.length === 0) return callback(new Error("No items to save"));

    // Step 1: Check stock for all items
    let errors = [];
    let checked = 0;

    items.forEach(item => {
        checkStock(item, (err) => {
            if (err) errors.push(err.message);
            checked++;
            if (checked === items.length) {
                if (errors.length > 0) return callback(new Error(errors.join(", ")));

                // Step 2: Stock OK → save bill master
                saveBill(bill, (err, billId) => {
                    if (err) return callback(err);

                    // Step 3: Save items & reduce stock
                    saveBillItems(billId, items, (itemErr) => {
                        if (itemErr) return callback(itemErr);

                        callback(null, billId);
                    });
                });
            }
        });
    });
};

module.exports = {
    saveBill,
    saveBillItems,
    checkStock,
    reduceStock,
    saveFullBill, // ✅ new method
};
