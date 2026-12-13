import { ToolArticle } from '@/components/everyday/ToolArticle';
import { Base64Tool } from '@/components/everyday/tools/Base64Tool';
import { content } from '@/content/everyday/base64-encoder-decoder';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <Base64Tool />
    </ToolArticle>
  );
}
