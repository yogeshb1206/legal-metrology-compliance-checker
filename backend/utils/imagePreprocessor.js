const sharp = require("sharp");
const path = require("path");

async function preprocessImage(inputPath) {
    const outputPath = path.join(
        path.dirname(inputPath),
        `processed-${path.basename(inputPath)}`
    );

    const metadata = await sharp(inputPath).metadata();

    const width = metadata.width;
    const height = metadata.height;

    if (!width || !height) {
        throw new Error("Unable to read image dimensions.");
    }

    console.log(`Original image: ${width} x ${height}`);

    await sharp(inputPath)
        .resize({
            width: Math.max(width * 4, 2400),
            withoutEnlargement: false
        })
        .grayscale()
        .normalize()
        .sharpen()
        .png()
        .toFile(outputPath);

    console.log("Preprocessed image created:", outputPath);

    return outputPath;
}

module.exports = {
    preprocessImage
};
