/**
 * @typedef {Object} AvatarEditableOptions
 * @property {string} hairVariant
 * @property {string[]} hairColor
 * @property {string[]} skinColor
 * @property {string} [facialHairVariant]
 * @property {string} clothesVariant
 * @property {string[]} clothingColor
 * @property {string[]} backgroundColor
 */

/**
 * @typedef {Object} AvatarConfig
 * @property {number} version
 * @property {"personas"} style
 * @property {"custom"} preset
 * @property {string} seed
 * @property {AvatarEditableOptions} options
 */

/**
 * @typedef {Object} AvatarSavePayload
 * @property {AvatarConfig} config
 * @property {string} svg
 * @property {string} svgDataUri
 */

/**
 * @typedef {Object} GeneratedAvatar
 * @property {string} svg
 * @property {string} svgDataUri
 */

export {};
