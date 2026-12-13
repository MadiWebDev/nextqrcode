import { ToolArticle } from '@/components/everyday/ToolArticle';
import { EmiTool } from '@/components/everyday/tools/EmiTool';
import { content } from '@/content/everyday/emi-calculator';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <EmiTool />
    </ToolArticle>
  );
}
