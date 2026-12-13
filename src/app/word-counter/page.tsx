import { ToolArticle } from '@/components/everyday/ToolArticle';
import { WordCounterTool } from '@/components/everyday/tools/WordCounterTool';
import { content } from '@/content/everyday/word-counter';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <WordCounterTool />
    </ToolArticle>
  );
}
