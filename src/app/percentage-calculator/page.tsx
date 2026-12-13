import { ToolArticle } from '@/components/everyday/ToolArticle';
import { PercentageTool } from '@/components/everyday/tools/PercentageTool';
import { content } from '@/content/everyday/percentage-calculator';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <PercentageTool />
    </ToolArticle>
  );
}
