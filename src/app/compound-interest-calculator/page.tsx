import { ToolArticle } from '@/components/everyday/ToolArticle';
import { CompoundTool } from '@/components/everyday/tools/CompoundTool';
import { content } from '@/content/everyday/compound-interest-calculator';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <CompoundTool />
    </ToolArticle>
  );
}
