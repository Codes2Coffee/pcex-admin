import { useState } from 'react';
import { useDisclosure } from '@mantine/hooks';

export function useParcelDetailsModal() {
  const [viewId, setViewId] = useState<string | null>(null);
  const [viewOpened, { open: viewOpen, close }] = useDisclosure();

  const showParcelDetailsModal = (parcelId: string) => {
    setViewId(parcelId);
    viewOpen();
  };

  const viewClose = () => {
    setViewId(null);
    close();
  };

  return {
    viewId,
    viewOpened,
    // viewOpen,
    viewClose,
    showParcelDetailsModal,
  };
}
