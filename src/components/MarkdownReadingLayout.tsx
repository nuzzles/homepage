import Markdown, { type Components } from "react-markdown"
import remarkGfm from "remark-gfm"
import { TableOfContents } from "./TableOfContents"
import { ContentHeading } from "./ContentHeading"
import { remarkHeadingIds } from "@/content/remarkHeadingIds"
import { useLanguage } from "@/hooks/useLanguage"
import { getDir, getHtmlLang } from "@/i18n/i18n"

const headings: Components = {
    h1: ({ id, children }) => (
        <ContentHeading level={1} id={id}>
            {children}
        </ContentHeading>
    ),
    h2: ({ id, children }) => (
        <ContentHeading level={2} id={id}>
            {children}
        </ContentHeading>
    ),
    h3: ({ id, children }) => (
        <ContentHeading level={3} id={id}>
            {children}
        </ContentHeading>
    ),
    h4: ({ id, children }) => (
        <ContentHeading level={4} id={id}>
            {children}
        </ContentHeading>
    ),
    h5: ({ id, children }) => (
        <ContentHeading level={5} id={id}>
            {children}
        </ContentHeading>
    ),
    h6: ({ id, children }) => (
        <ContentHeading level={6} id={id}>
            {children}
        </ContentHeading>
    ),
}

export const MarkdownBody = ({
    body,
    prefix,
    components,
}: {
    body: string
    prefix: string
    components?: Components
}) => (
    <Markdown remarkPlugins={[remarkGfm, [remarkHeadingIds, { prefix }]]} components={{ ...components, ...headings }}>
        {body}
    </Markdown>
)

export const MarkdownReadingLayout = ({
    sections,
    introduction,
    introductionId,
    labelledBy,
    components,
}: {
    sections: { id: string; title: string; body: string }[]
    introduction?: string
    introductionId?: string
    labelledBy?: string
    components?: Components
}) => {
    const { language } = useLanguage()
    return (
        <div className="about-layout">
            <div className="markdown-sidebar">
                <TableOfContents sections={sections} />
            </div>
            <article
                className="about-prose"
                aria-labelledby={labelledBy}
                lang={getHtmlLang(language)}
                dir={getDir(language)}
            >
                {introduction && (
                    <div id={introductionId} className="markdown-introduction">
                        <MarkdownBody body={introduction} prefix="introduction" components={components} />
                    </div>
                )}
                {sections.map(({ id, title, body }) => (
                    <section id={id} key={id}>
                        <ContentHeading anchorId={id}>{title}</ContentHeading>
                        <MarkdownBody body={body} prefix={id} components={components} />
                    </section>
                ))}
            </article>
        </div>
    )
}
