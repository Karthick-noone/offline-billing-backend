const BillModel = require("../../models/bills/bill.model");

// Save bill controller with logs
const saveBill = (req, res) => {
    try {
        const {
            paymentMode,
            customerName,
            customerMobile,
            gstIncluded,
            items,
            extraDiscount
        } = req.body;

        console.log("===== Saving Bill =====");
        console.log("Customer:", customerName, customerMobile);
        console.log("Payment Mode:", paymentMode);
        console.log("GST Included:", gstIncluded);
        console.log("Extra Discount:", extraDiscount || 0);
        console.log("Items received:", items);

        if (!items || items.length === 0) {
            console.warn("Attempted to save empty bill");
            return res.status(400).json({ message: "Bill must have at least one item." });
        }

        const totalItems = items.length;

        // Calculate subtotal and total discount
        const subtotal = items.reduce((sum, item) => sum + Number(item.qty) * Number(item.rate), 0);
        const totalDiscount = items.reduce((sum, item) => sum + Number(item.discount || 0), 0);
        const netAmount = subtotal - totalDiscount - (extraDiscount || 0);

        console.log("Subtotal:", subtotal, "Total Discount:", totalDiscount, "Net Amount:", netAmount);

        const billData = {
            paymentMode,
            customerName,
            customerMobile,
            gstIncluded,
            totalItems,
            subtotal,
            totalDiscount,
            extraDiscount: extraDiscount || 0,
            netAmount
        };

        // Save bill master
        BillModel.saveBill(billData, (err, billId) => {
            if (err) {
                console.error("[BillModel ERROR] Failed to save bill master:", err.message);
                return res.status(500).json({ message: err.message });
            }

            console.log(`[BillModel] Bill master saved with ID: ${billId}`);

            // Save bill items
            BillModel.saveBillItems(billId, items, (err) => {
                if (err) {
                    console.error("[BillModel ERROR] Failed to save bill items:", err.message);
                    return res.status(500).json({ message: err.message });
                }

                console.log(`[BillModel] Bill items saved successfully for Bill ID: ${billId}`);
                console.log("===== Bill Saved Successfully =====");

                res.json({ message: "Bill saved successfully", billId });
            });
        });

    } catch (err) {
        console.error("[Controller ERROR]", err);
        res.status(500).json({ message: "Server error" });
    }
};

module.exports = {
    saveBill,
};
