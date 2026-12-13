import { ToolArticle } from '@/components/everyday/ToolArticle';
import { PasswordTool } from '@/components/everyday/tools/PasswordTool';
import { content } from '@/content/everyday/password-generator';

export default function Page() {
  return (
    <ToolArticle content={content}>
      <PasswordTool />
    </ToolArticle>
  );
}
