const sharp = require('sharp');
const path = require('path');

async function generateFavicon() {
  try {
    // Convert SVG to PNG
    await sharp(path.join(__dirname, '../public/favicon.svg'))
      .resize(192, 192)
      .png()
      .toFile(path.join(__dirname, '../public/favicon.png'));

    // Generate apple icon
    await sharp(path.join(__dirname, '../public/favicon.svg'))
      .resize(180, 180)
      .png()
      .toFile(path.join(__dirname, '../public/apple-icon.png'));

    console.log('Favicon generated successfully!');
  } catch (error) {
    console.error('Error generating favicon:', error);
  }
}

generateFavicon();
