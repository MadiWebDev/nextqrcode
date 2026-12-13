import { ToolArticle } from '@/components/everyday/ToolArticle';
import { UnitTool } from '@/components/everyday/tools/UnitTool';
import { content } from '@/content/everyday/unit-converter';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <UnitTool />
    </ToolArticle>
  );
}
