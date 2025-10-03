const BillModel = require("../../models/bills/bill.model");

const saveBill = (req, res) => {
    try {
        const {
            paymentMode,
            customerName,
            customerMobile,
            gstIncluded,
            items,
            subtotal,
            totalDiscount,
            extraDiscount,
            netAmount,
        } = req.body;

        console.log("===== Saving Bill =====");
        console.log("Customer:", customerName, customerMobile);
        console.log("Payment Mode:", paymentMode);
        console.log("GST Included:", gstIncluded);
        console.log("Extra Discount:", extraDiscount || 0);
        console.log("Items received:", items);
        console.log("Subtotal:", subtotal, "Total Discount:", totalDiscount, "Net Amount:", netAmount);

        if (!items || items.length === 0) {
            console.warn("Attempted to save empty bill");
            return res.status(400).json({ message: "Bill must have at least one item." });
        }

        // Build bill master data
        const billData = {
            paymentMode,
            customerName,
            customerMobile,
            gstIncluded,
            totalItems: items.length,
            subtotal: Number(subtotal) || 0,
            totalDiscount: Number(totalDiscount) || 0,
            extraDiscount: Number(extraDiscount) || 0,
            netAmount: Number(netAmount) || 0,
        };

        // ✅ Use saveFullBill to check stock first and save everything
        BillModel.saveFullBill(billData, items, (err, billId) => {
            if (err) {
                console.error("Failed to save bill:", err.message);
                return res.status(400).json({ message: err.message });
            }

            console.log(`[BillModel] Bill saved successfully with ID: ${billId}`);
            res.json({
                message: "Bill saved successfully",
                billId,
                ...billData,
                items,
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
