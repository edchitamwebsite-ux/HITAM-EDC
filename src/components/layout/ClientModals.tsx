'use client';

import * as React from 'react';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { PitchIdeaModal } from '@/components/modals/PitchIdeaModal';
import { EventRegisterModal } from '@/components/modals/EventRegisterModal';
import { RoleApplyModal } from '@/components/modals/RoleApplyModal';
import { StartupDetailDrawer } from '@/components/startups/StartupDetailDrawer';
import { AnnouncementPopup } from '@/components/events/AnnouncementPopup';

export function ClientModals() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <>
      <CommandPalette />
      <PitchIdeaModal />
      <EventRegisterModal />
      <RoleApplyModal />
      <StartupDetailDrawer />
      <AnnouncementPopup />
    </>
  );
}
