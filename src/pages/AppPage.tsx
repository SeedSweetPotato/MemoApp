import { AppLayout } from '@/components/layout/AppLayout';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { EditorContainer } from '@/components/editor/EditorContainer';
import { useUIStore } from '@/stores/uiStore';
import { useFile } from '@/hooks/useFile';

function HeaderTitle() {
  const id = useUIStore((s) => s.selectedFileId);
  const file = useFile(id);
  return <>{file?.name ?? 'My Notes'}</>;
}

export default function AppPage() {
  return (
    <AppLayout
      sidebar={<Sidebar />}
      mobileHeader={<MobileHeader title={<HeaderTitle />} />}
    >
      <EditorContainer />
    </AppLayout>
  );
}
