// CaptionedImageExtension.ts
import { Node, mergeAttributes } from '@tiptap/core'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import type { Component } from 'vue'
import type { NodeViewProps } from '@tiptap/core'
import CaptionedImageComponent from './CaptionedImageComponent.vue'

export interface CaptionedImageOptions {
  inline: boolean
  allowBase64: boolean
  HTMLAttributes: Record<string, any>
}

export interface CaptionedImageAttributes {
  src: string
  alt?: string
  title?: string
  caption?: string
  width?: number
  height?: number
  align?: 'left' | 'center' | 'right'
  textWrap?: boolean
}

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    captionedImage: {
      /**
       * Insertar una imagen con caption
       */
      setCaptionedImage: (options: CaptionedImageAttributes) => ReturnType
    }
  }
}

export const CaptionedImage = Node.create<CaptionedImageOptions>({
  name: 'captionedImage',

  group: 'block',

  selectable: true,

  draggable: true,

  atom: true,

  addOptions() {
    return {
      inline: false,
      allowBase64: true,
      HTMLAttributes: {},
    }
  },

  addAttributes() {
    return {
      src: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-src') || '',
        renderHTML: (attributes) => {
          if (!attributes.src) {
            return {}
          }
          return {
            'data-src': attributes.src,
          }
        },
      },
      alt: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-alt') || '',
        renderHTML: (attributes) => {
          if (!attributes.alt) {
            return {}
          }
          return {
            'data-alt': attributes.alt,
          }
        },
      },
      title: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-title') || '',
        renderHTML: (attributes) => {
          if (!attributes.title) {
            return {}
          }
          return {
            'data-title': attributes.title,
          }
        },
      },
      caption: {
        default: '',
        parseHTML: (element) => element.getAttribute('data-caption') || '',
        renderHTML: (attributes) => {
          if (!attributes.caption) {
            return {}
          }
          return {
            'data-caption': attributes.caption,
          }
        },
      },
      width: {
        default: 100,
        parseHTML: (element) => {
          const width = element.getAttribute('data-width')
          return width ? parseInt(width, 10) : 100
        },
        renderHTML: (attributes) => {
          return {
            'data-width': String(attributes.width),
          }
        },
      },
      height: {
        default: undefined,
        parseHTML: (element) => {
          const height = element.getAttribute('data-height')
          return height ? parseInt(height, 10) : undefined
        },
        renderHTML: (attributes) => {
          if (!attributes.height) {
            return {}
          }
          return {
            'data-height': String(attributes.height),
          }
        },
      },
      align: {
        default: 'center' as const,
        parseHTML: (element) => {
          const align = element.getAttribute('data-align')
          return (align as 'left' | 'center' | 'right') || 'center'
        },
        renderHTML: (attributes) => {
          return {
            'data-align': attributes.align,
          }
        },
      },
      textWrap: {
        default: false,
        parseHTML: (element) => element.getAttribute('data-text-wrap') === 'true',
        renderHTML: (attributes) => {
          return {
            'data-text-wrap': attributes.textWrap ? 'true' : 'false',
          }
        },
      },
      placeholder: {
        default: 'https://placehold.co/800x400',
      },
    }
  },

  parseHTML() {
    return [
      {
        tag: 'div[data-type="captioned-image"]',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const src =
      HTMLAttributes['data-src'] || HTMLAttributes.placeholder || 'https://placehold.co/800x400'

    const alt = HTMLAttributes['data-alt'] || 'Image'
    const width = HTMLAttributes['data-width'] || '100'
    const height = HTMLAttributes['data-height']
    const caption = HTMLAttributes['data-caption']

    const imgStyle = `width: ${width}%; max-width: 100%;${height ? ` height: ${height}px; object-fit: cover;` : ''}`

    return [
      'div',
      mergeAttributes(
        { 'data-type': 'captioned-image' },
        this.options.HTMLAttributes,
        HTMLAttributes,
      ),
      [
        'div',
        { class: 'captioned-image-content' },
        [
          'img',
          {
            src,
            alt,
            style: imgStyle,
          },
        ],
        caption
          ? [
              'p',
              {
                class: 'captioned-image-caption',
                style:
                  'margin-top: 0.5rem; font-size: 0.875rem; color: #6b7280; font-style: italic; text-align: center;',
              },
              caption,
            ]
          : '',
      ],
    ]
  },

  addCommands() {
    return {
      setCaptionedImage:
        (options: CaptionedImageAttributes) =>
        ({ commands }) => {
          return commands.insertContent({
            type: this.name,
            attrs: {
              src: options.src || '',
              alt: options.alt || '',
              title: options.title || '',
              caption: options.caption || '',
              width: options.width || 100,
              height: options.height,
              align: options.align || 'center',
              textWrap: options.textWrap || false,
            },
          })
        },
    }
  },

  addNodeView() {
    return VueNodeViewRenderer(CaptionedImageComponent as unknown as Component<NodeViewProps>)
  },
})

export default CaptionedImage
