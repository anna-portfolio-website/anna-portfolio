import { PortableText, type PortableTextComponents, type PortableTextBlock } from "@portabletext/react";

const COLUMN = "mx-auto max-w-screen-md whitespace-pre-line";

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => <p className={`my-6 ${COLUMN}`}>{children}</p>,
    h3: ({ children }) => <h3 className={`my-6 text-lg font-bold ${COLUMN}`}>{children}</h3>,
    large: ({ children }) => <p className={`mt-6 -mb-6 text-xl ${COLUMN}`}>{children}</p>,
  },
  list: {
    bullet: ({ children }) => <ul className={`my-6 sm:my-12 flex flex-col gap-0.5 ${COLUMN}`}>{children}</ul>,
  },
  listItem: { bullet: ({ children }) => <li>{children}</li> },
  marks: {
    strong: ({ children }) => <b>{children}</b>,
    link: ({ value, children }) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer" className="underline">
        {children}
      </a>
    ),
  },
};

/** Plain variant for the About page: no per-block margins or column width. */
const plain: PortableTextComponents = {
  ...components,
  block: { normal: ({ children }) => <p className="whitespace-pre-line">{children}</p> },
};

export default function RichText({ value, variant = "article" }: { value?: PortableTextBlock[]; variant?: "article" | "plain" }) {
  if (!value?.length) return null;
  return <PortableText value={value} components={variant === "plain" ? plain : components} />;
}
