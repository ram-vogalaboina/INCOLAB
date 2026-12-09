const maxPhotoBytes = 512 * 1024;
const jpegPrefix = 'data:image/jpeg;base64,';

function invalid(message) {
  return Object.assign(new Error(message), { status: 400 });
}

export function validateProfilePhoto(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string' || !value.startsWith(jpegPrefix)) {
    throw invalid('Choose a valid JPG, PNG, or WebP image.');
  }

  const encoded = value.slice(jpegPrefix.length);
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(encoded)) {
    throw invalid('Choose a valid JPG, PNG, or WebP image.');
  }

  const bytes = Buffer.from(encoded, 'base64');
  if (
    bytes.length > maxPhotoBytes ||
    bytes.toString('base64') !== encoded ||
    bytes.length < 4 ||
    bytes[0] !== 0xff ||
    bytes[1] !== 0xd8 ||
    bytes[2] !== 0xff ||
    bytes[bytes.length - 2] !== 0xff ||
    bytes[bytes.length - 1] !== 0xd9
  ) {
    throw invalid('That photo is invalid or too large. Choose another image.');
  }

  return value;
}
