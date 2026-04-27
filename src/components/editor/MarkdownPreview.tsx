import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

type Props = {
  markdown: string;
};

export function MarkdownPreview({ markdown }: Props) {
  return (
    <div className="prose-mini h-full overflow-y-auto px-4 sm:px-6 py-4 scrollbar-thin">
      {markdown.trim() ? (
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
      ) : (
        <p className="text-muted-foreground">미리보기 내용이 없습니다.</p>
      )}
    </div>
  );
}
