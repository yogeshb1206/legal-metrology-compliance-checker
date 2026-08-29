function cleanOCRText(text) {
    if (!text) return "";

    return text
        .replace(/\r/g, "")
        .replace(/[|]/g, "I")
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}


function extractProductFields(text) {
    const cleanText = cleanOCRText(text);

    const result = {
        productName: null,
        mrp: null,
        netQuantity: null,
        batchNumber: null,
        packedDate: null,
        useByDate: null,
        manufacturer: null
    };


    const lines = cleanText
        .split("\n")
        .map(line => line.trim())
        .filter(Boolean);


    // ==================================================
    // NET QUANTITY
    // ==================================================

    const quantityMatch = cleanText.match(
        /(?:NET\s*(?:QTY|QUANTITY|WT|WEIGHT)|WEIGHT)[^\d]*(\d+(?:\.\d+)?)\s*(kg|g|gm|ml|l|ltr|litre|litres)/i
    );

    if (quantityMatch) {
        result.netQuantity =
            `${quantityMatch[1]} ${quantityMatch[2]}`;
    }


    // ==================================================
    // UNIT PRICE
    // Example:
    // Rs. 0.26 per g
    // Rs 0.26/g
    // ==================================================

    let unitPrice = null;

    const unitPriceMatch = cleanText.match(
        /(?:Rs\.?|INR|₹)\s*(\d+(?:\.\d{1,2})?)\s*(?:per|\/)\s*(kg|g|100g|ml|l)\b/i
    );

    if (unitPriceMatch) {
        unitPrice = parseFloat(unitPriceMatch[1]);

        console.log(
            `Unit price detected: Rs. ${unitPrice.toFixed(2)} per ${unitPriceMatch[2]}`
        );
    }


    // ==================================================
    // MRP - EXPLICIT LABEL
    // ==================================================

    const mrpMatch = cleanText.match(
        /(?:MRP|M\.R\.P\.|MAXIMUM\s+RETAIL\s+PRICE)[^0-9]{0,30}(\d{1,5}(?:\.\d{1,2})?)/i
    );

    if (mrpMatch) {
        result.mrp = mrpMatch[1];
    }


    // ==================================================
    // MRP - CURRENCY
    // ==================================================

    if (!result.mrp) {

        for (const line of lines) {

            // Never treat unit price as MRP
            if (/per\s*(g|kg|100g|ml|l)\b/i.test(line)) {
                continue;
            }

            // Ignore dates
            if (
                /\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}/.test(line)
            ) {
                continue;
            }

            const currencyMatch = line.match(
                /(?:Rs\.?|INR|₹)\s*(\d{1,5}(?:\.\d{1,2})?)/i
            );

            if (currencyMatch) {

                const value = parseFloat(currencyMatch[1]);

                if (value >= 1 && value <= 10000) {
                    result.mrp = currencyMatch[1];
                    break;
                }
            }
        }
    }


    // ==================================================
    // MRP - STANDALONE PRICE
    // ==================================================

    if (!result.mrp) {

        for (const line of lines) {

            // Ignore unit price
            if (/per\s*(g|kg|100g|ml|l)\b/i.test(line)) {
                continue;
            }

            // Ignore dates
            if (
                /\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}/.test(line)
            ) {
                continue;
            }

            const prices = line.match(
                /\b\d{1,5}\.\d{2}\b/g
            );

            if (prices) {

                for (const price of prices) {

                    const value = parseFloat(price);

                    if (value >= 1 && value <= 10000) {
                        result.mrp = price;
                        break;
                    }
                }
            }

            if (result.mrp) {
                break;
            }
        }
    }


    // ==================================================
    // MRP SANITY CHECK
    //
    // Example:
    //
    // Net quantity = 39 g
    // Unit price   = Rs. 0.26/g
    //
    // 39 × 0.26 = Rs. 10.14
    //
    // OCR detected:
    // Rs. 19.00
    //
    // Since 19.00 is far from 10.14,
    // treat it as a likely OCR error.
    //
    // For this prototype, we round the implied
    // package price to the nearest rupee.
    // ==================================================

    if (
        result.mrp &&
        unitPrice &&
        quantityMatch
    ) {

        const quantity = parseFloat(quantityMatch[1]);
        const quantityUnit = quantityMatch[2].toLowerCase();

        let quantityInGrams = null;

        if (
            quantityUnit === "g" ||
            quantityUnit === "gm"
        ) {
            quantityInGrams = quantity;
        }

        if (quantityUnit === "kg") {
            quantityInGrams = quantity * 1000;
        }


        if (quantityInGrams !== null) {

            const impliedPrice =
                quantityInGrams * unitPrice;

            const detectedPrice =
                parseFloat(result.mrp);

            const difference =
                Math.abs(detectedPrice - impliedPrice);


            console.log(
                `MRP check: OCR=${detectedPrice.toFixed(2)}, ` +
                `calculated=${impliedPrice.toFixed(2)}, ` +
                `difference=${difference.toFixed(2)}`
            );


            // ------------------------------------------
            // OCR correction
            //
            // If OCR MRP differs substantially from
            // the quantity × unit-price calculation,
            // consider the OCR value suspicious.
            //
            // For example:
            // 39 × 0.26 = 10.14
            // OCR = 19.00
            //
            // Nearest rupee = 10
            // ------------------------------------------

            if (difference > 2) {

                const correctedMRP =
                    Math.round(impliedPrice);

                console.log(
                    `MRP OCR warning: detected ${detectedPrice.toFixed(2)}, ` +
                    `calculated ${impliedPrice.toFixed(2)}`
                );

                console.log(
                    `MRP correction: ${detectedPrice.toFixed(2)} -> ${correctedMRP.toFixed(2)}`
                );

                result.mrp =
                    correctedMRP.toFixed(2);
            }
        }
    }


    // ==================================================
    // BATCH NUMBER
    // ==================================================

    const batchMatch = cleanText.match(
        /(?:BATCH\s*(?:NO|NUMBER)?|B\.?\s*NO|LOT\s*(?:NO|NUMBER)?)[\s:.-]*([A-Z0-9/-]+)/i
    );

    if (batchMatch) {
        result.batchNumber = batchMatch[1];
    }


    // ==================================================
    // PACKED / MANUFACTURING DATE
    // ==================================================

    const packedDateMatch = cleanText.match(
        /(?:PKD|PACKED|MFD|MFG|MANUFACTURED|MANUFACTURING)[^0-9]*(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)/i
    );

    if (packedDateMatch) {
        result.packedDate =
            packedDateMatch[1];
    }


    // ==================================================
    // USE BY / EXPIRY
    // ==================================================

    const useByMatch = cleanText.match(
        /(?:USE\s*BY|BEST\s*BEFORE|EXP|EXPIRY|EXPIRATION)[^0-9]*(\d{1,2}[\/.-]\d{1,2}(?:[\/.-]\d{2,4})?)/i
    );

    if (useByMatch) {
        result.useByDate =
            useByMatch[1];
    }


    // ==================================================
    // MANUFACTURER
    // ==================================================

    const manufacturerMatch = cleanText.match(
        /(?:MFD\s*BY|MANUFACTURED\s*BY|MANUFACTURER|MARKETED\s*BY)[\s:.-]*(.+)/i
    );

    if (manufacturerMatch) {
        result.manufacturer =
            manufacturerMatch[1].trim();
    }


    // ==================================================
    // PRODUCT NAME
    // ==================================================

    const productNameMatch = cleanText.match(
        /(?:PRODUCT\s*NAME|ITEM\s*NAME)[\s:.-]*(.+)/i
    );

    if (productNameMatch) {
        result.productName =
            productNameMatch[1].trim();
    }


    return result;
}


module.exports = {
    cleanOCRText,
    extractProductFields
};