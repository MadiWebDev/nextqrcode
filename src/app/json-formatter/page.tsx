import { ToolArticle } from '@/components/everyday/ToolArticle';
import { JsonTool } from '@/components/everyday/tools/JsonTool';
import { content } from '@/content/everyday/json-formatter';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <JsonTool />
    </ToolArticle>
  );
}
