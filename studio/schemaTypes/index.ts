import { richText } from "./richText";
import { imageBlock } from "./blocks/imageBlock";
import { loopVideoBlock } from "./blocks/loopVideoBlock";
import { vimeoBlock } from "./blocks/vimeoBlock";
import { textBlock } from "./blocks/textBlock";
import { project } from "./project";
import { about } from "./about";
import { siteSettings } from "./siteSettings";
import { menu } from "./menu";

export const schemaTypes = [richText, imageBlock, loopVideoBlock, vimeoBlock, textBlock, project, menu, about, siteSettings];
