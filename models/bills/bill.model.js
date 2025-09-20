const db = require("../../database/db");

// Save bill master info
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
        callback(null, this.lastID); // return generated bill id
    });
};

const saveBillItems = (billId, items, callback) => {
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const stmt = db.prepare(`
        INSERT INTO bill_items 
        (bill_id, item_id, code, name, qty, unit, rate, discount, total, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let errors = [];
    let processed = 0;

    for (const item of items) {
        const total = Number(item.qty) * Number(item.rate) - Number(item.discount || 0);

        stmt.run([
            billId,
            item.id || null,
            item.code,
            item.name,
            item.qty,
            item.unit,
            item.rate,
            item.discount || 0,
            total,
            createdAt,
            updatedAt
        ], (err) => {
            if (err) {
                console.error(`[BillItem ERROR] ${item.name}:`, err.message);
                errors.push(err);
            }

            if (item.id) {
                reduceStock(item.id, item.qty, (stockErr) => {
                    if (stockErr) errors.push(stockErr);
                    processed++;
                    if (processed === items.length) {
                        stmt.finalize(() => callback(errors.length ? errors : null));
                    }
                });
            } else {
                processed++;
                if (processed === items.length) {
                    stmt.finalize(() => callback(errors.length ? errors : null));
                }
            }
        });
    }
};



const reduceStock = (itemId, qty, callback) => {
    const sql = `
        UPDATE items
        SET stock = stock - ?
        WHERE id = ? AND stock >= ?
    `;
    db.run(sql, [qty, itemId, qty], function (err) {
        if (err) {
            console.error(`[Stock ERROR] Item ID ${itemId}:`, err.message);
            return callback(err);
        }
        if (this.changes === 0) {
            console.warn(`[Stock WARN] Insufficient stock for Item ID ${itemId}, attempted to reduce ${qty}`);
            return callback(new Error(`Insufficient stock for item ID ${itemId}`));
        }
        console.log(`[Stock REDUCED] Item ID ${itemId} reduced by ${qty}. Rows affected: ${this.changes}`);
        callback(null);
    });
};


module.exports = {
    saveBill,
    saveBillItems
};
