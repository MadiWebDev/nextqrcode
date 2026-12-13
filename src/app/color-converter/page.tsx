import { ToolArticle } from '@/components/everyday/ToolArticle';
import { ColorTool } from '@/components/everyday/tools/ColorTool';
import { content } from '@/content/everyday/color-converter';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <ColorTool />
    </ToolArticle>
  );
}
