/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { OperasionalScreen } from './components/OperasionalScreen';
import { OpenPublikScreen } from './components/OpenPublikScreen';
import { ComplaintAdminScreen } from './components/complaints/ComplaintAdminScreen';
import { CarbonProject, INITIAL_GENERIC_PROJECTS } from './utils/carbonCalc';

type AppMode = 'login' | 'operasional' | 'publik' | 'pengaduan-admin';

export default function App() {
  const [mode, setMode] = useState<AppMode>('login');
  const [operatorName, setOperatorName] = useState<string>('Teknisi Verifikasi');
  const [projects, setProjects] = useState<CarbonProject[]>(INITIAL_GENERIC_PROJECTS);
  const [draftProject, setDraftProject] = useState<CarbonProject>(() => ({
    ...INITIAL_GENERIC_PROJECTS[0],
    id: 'proj-draft-baru',
  }));
  const [selectedPublikProjectId, setSelectedPublikProjectId] = useState<string | null>(null);

  // Support ?autostart=1 to jump directly to Open Publik main view
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      setMode('publik');
    } else if (params.get('mode') === 'operasional') {
      setMode('operasional');
    } else if (params.get('mode') === 'pengaduan-admin') {
      setMode('pengaduan-admin');
    }
  }, []);

  const handleLoginOperasional = (username: string) => {
    setOperatorName(username);
    setMode('operasional');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenPublik = () => {
    setSelectedPublikProjectId(null);
    setMode('publik');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePublishDraft = (publishedProject: CarbonProject) => {
    setProjects((prev) => {
      const existingIndex = prev.findIndex(
        (p) =>
          p.id === publishedProject.id ||
          // Perbaikan: field srnRegistryNumber tidak ada di CarbonProject (sebelumnya memicu TypeError saat publish).
          (!!p.referenceCode &&
            p.referenceCode.trim().toLowerCase() ===
              (publishedProject.referenceCode ?? '').trim().toLowerCase()) ||
          p.projectName.trim().toLowerCase() === publishedProject.projectName.trim().toLowerCase()
      );
      if (existingIndex >= 0) {
        const updatedList = [...prev];
        updatedList[existingIndex] = publishedProject;
        const [item] = updatedList.splice(existingIndex, 1);
        return [item, ...updatedList];
      }
      return [publishedProject, ...prev];
    });
    setDraftProject(publishedProject);
  };

  const handleSelectProjectToEdit = (project: CarbonProject) => {
    setDraftProject({ ...project });
    setMode('operasional');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchToOpenPublikFromOperasional = (projectId?: string) => {
    // If the operator clicks "Lihat Hasil di Open Publik", ensure any current draft edits are reflected
    const existsInProjects = projects.some((p) => p.id === projectId);
    if (!existsInProjects && projectId === draftProject.id) {
      handlePublishDraft(draftProject);
    }
    setSelectedPublikProjectId(null);
    setMode('publik');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (mode === 'login') {
    return (
      <LoginScreen
        onLoginOperasional={handleLoginOperasional}
        onOpenPublik={handleOpenPublik}
        onOpenComplaintAdmin={() => setMode('pengaduan-admin')}
      />
    );
  }

  if (mode === 'pengaduan-admin') {
    return <ComplaintAdminScreen onExit={() => setMode('login')} />;
  }

  if (mode === 'operasional') {
    return (
      <OperasionalScreen
        operatorName={operatorName}
        projects={projects}
        draftProject={draftProject}
        onUpdateDraft={setDraftProject}
        onPublishDraft={handlePublishDraft}
        onSelectProjectToEdit={handleSelectProjectToEdit}
        onSwitchToOpenPublik={handleSwitchToOpenPublikFromOperasional}
        onLogout={() => setMode('login')}
      />
    );
  }

  return (
    <OpenPublikScreen
      projects={projects}
      selectedProjectId={selectedPublikProjectId}
      onSelectProject={setSelectedPublikProjectId}
      onSwitchToLogin={() => setMode('login')}
      onSwitchToOperasional={(projectToEdit) => {
        if (projectToEdit) {
          setDraftProject({ ...projectToEdit });
        }
        setMode('operasional');
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }}
    />
  );
}
