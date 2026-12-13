import { ToolArticle } from '@/components/everyday/ToolArticle';
import { AgeTool } from '@/components/everyday/tools/AgeTool';
import { content } from '@/content/everyday/age-calculator';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <AgeTool />
    </ToolArticle>
  );
}
