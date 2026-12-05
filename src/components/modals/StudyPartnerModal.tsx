import React from 'react';
import { User } from '../../types';
import { StudyPartnerWorkspace } from '../study/StudyPartnerWorkspace';

interface StudyPartnerModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentUser?: User | null;
  onUpdateUser?: (user: User) => void;
  onRequireAuth?: (mode?: 'login' | 'register') => void;
  onOpenRoboCon?: () => void;
}

export const StudyPartnerModal: React.FC<StudyPartnerModalProps> = ({
  isOpen,
  onClose,
  studentUser = null,
  onUpdateUser,
  onRequireAuth,
  onOpenRoboCon,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-hidden"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-6xl h-[92vh] bg-white rounded-3xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden"
      >
        <StudyPartnerWorkspace
          isActive={isOpen}
          studentUser={studentUser}
          onUpdateUser={onUpdateUser}
          onRequireAuth={onRequireAuth}
          onOpenRoboCon={onOpenRoboCon}
          onClose={onClose}
        />
      </div>
    </div>
  );
};
