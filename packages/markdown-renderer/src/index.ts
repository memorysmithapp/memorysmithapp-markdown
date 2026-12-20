// The entry point of @memorysmithapp/markdown-renderer.
export { NoteBody, type NoteBodyProps, type NoteMode } from './NoteBody.js';
export type { NoteButtons } from './NoteActions.js';
// Types only: the editor, which follows them, stays on its own subpath until a note is edited.
export type { SaveAction, SaveNotice, SaveOutcome, SaveRefusal } from './edit/saves.js';
export { isAttachRefusal } from './host.js';
export type { AttachAttributes, AttachmentRequest, AttachProgress, AttachRefusal, EmbeddedNote, KeptFile, KeptFileEntry, LinkChoiceNote, LinkChoices, LinkRequest, NoteHost } from './host.js';
export { ENGLISH, type EditorWords, type NoteStrings, type NoteStringsInput } from './strings.js';
export {
  customPropertyOf,
  DEFAULT_THEME,
  defineTheme,
  THEME_PROPERTIES,
  THEME_SLOTS,
  type BlockquoteSlotProps,
  type CalloutSlotProps,
  type CodeBlockSlotProps,
  type DiagramSlotProps,
  type EmbedSlotProps,
  type FootnotesSlotProps,
  type HeadingSlotProps,
  type InlineCodeSlotProps,
  type ModeSwitchSlotProps,
  type AttachmentSlotProps,
  type PropertiesSlotProps,
  type Scheme,
  type TableSlotProps,
  type TaskBoxSlotProps,
  type Theme,
  type ThemeComponents,
  type ThemeProperties,
  type WikilinkSlotProps,
} from './theme.js';
export { followable } from './address.js';
export { readDimensions, readImageAlt, writeDimensions, type Dimensions, type ImageAlt } from './image-dimensions.js';
export {
  codeRegions,
  fenceRegions,
  headingKey,
  remoteImageHosts,
  resolveWikilinks,
  splitFrontmatter,
  tableRegions,
  toUnixNewlines,
  type SplitDocument,
} from './source.js';
export { ordinalAt, taskBoxes, taskCheckedAt, toggleTaskAt } from './tasklist.js';
export { readProperties, type NoteProperties, type PropertyEntry, type PropertyShape } from './properties.js';
export { DELEGATED_TO_THE_BASE_PARSER, unclassified } from './delegated.js';
export type { TableAppendix } from './appendices.js';
export type { NoteStyle, StyleAlignment, StyleFont } from './note-style.js';
export {
  readContents,
  type ContentsLayer,
  type ContentsList,
  type ContentsListOptions,
  type ContentsMedium,
  type ContentsNoticeCode,
  type ContentsPlace,
  type ContentsProblem,
  type ContentsSettings,
} from './contents.js';
export { slugOf } from './outline.js';
export {
  readPropertiesBlock,
  type PropertiesLayer,
  type PropertiesNoticeCode,
  type PropertiesProblem,
  type PropertiesSettings,
} from './properties-block.js';
export {
  runTableQuery,
  type DrawnColumn,
  type TableColumn,
  type TableColumnKind,
  type TableFormat,
  type TablePage,
  type TableRequest,
  type TableRow,
  type TableRowView,
  type TableSchema,
  type TableSortKey,
  type TableValue,
} from './table-block.js';
