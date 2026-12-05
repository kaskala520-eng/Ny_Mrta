import React from 'react';
import { 
  Languages, 
  ArrowLeftRight, 
  Mic, 
  Image as ImageIcon, 
  GraduationCap,
  Bot,
  BookOpen,
  BookOpenCheck
} from 'lucide-react';
import { ServiceType } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface ServiceCardsProps {
  onSelectService: (service: ServiceType) => void;
  activeService?: ServiceType | null;
}

export const ServiceCards: React.FC<ServiceCardsProps> = ({
  onSelectService,
  activeService,
}) => {
  const { t, isRTL } = useLanguage();

  const services = [
    {
      id: 'robocon' as ServiceType,
      title: isRTL ? 'المعلم روبوكون (RoboCon)' : 'RoboCon AI Friend',
      badge: isRTL ? 'جديد' : 'New',
      icon: Bot,
      iconBg: 'bg-cyan-500/15 dark:bg-cyan-500/20 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30 dark:border-cyan-400/40',
      hoverBorder: 'hover:border-cyan-400 dark:hover:border-cyan-500/70 hover:shadow-cyan-500/15',
    },
    {
      id: 'language-secrets' as ServiceType,
      title: isRTL ? 'لسان الشعوب' : 'Tongues of Peoples',
      badge: isRTL ? 'مفتوح للجميع' : 'Open',
      icon: BookOpen,
      iconBg: 'bg-indigo-500/15 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 dark:border-indigo-400/40',
      hoverBorder: 'hover:border-indigo-400 dark:hover:border-indigo-500/70 hover:shadow-indigo-500/15',
    },
    {
      id: 'interaction' as ServiceType,
      title: isRTL ? 'خانة التفاعل' : 'Interaction Space',
      badge: isRTL ? 'كتاب تفاعلي' : 'Interactive',
      icon: BookOpenCheck,
      iconBg: 'bg-violet-500/15 dark:bg-violet-500/20 text-violet-600 dark:text-violet-400 border border-violet-500/30 dark:border-violet-400/40',
      hoverBorder: 'hover:border-violet-400 dark:hover:border-violet-500/70 hover:shadow-violet-500/15',
    },
    {
      id: 'translate' as ServiceType,
      title: t.serviceTranslate,
      icon: Languages,
      iconBg: 'bg-teal-500/10 dark:bg-teal-500/15 text-teal-600 dark:text-teal-400 border border-teal-500/20 dark:border-teal-500/30',
      hoverBorder: 'hover:border-teal-400 dark:hover:border-teal-500/70 hover:shadow-teal-500/10',
    },
    {
      id: 'convert' as ServiceType,
      title: t.serviceConvert,
      icon: ArrowLeftRight,
      iconBg: 'bg-blue-500/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/20 dark:border-blue-500/30',
      hoverBorder: 'hover:border-blue-400 dark:hover:border-blue-500/70 hover:shadow-blue-500/10',
    },
    {
      id: 'voice' as ServiceType,
      title: t.serviceVoice,
      icon: Mic,
      iconBg: 'bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20 dark:border-rose-500/30',
      hoverBorder: 'hover:border-rose-400 dark:hover:border-rose-500/70 hover:shadow-rose-500/10',
    },
    {
      id: 'image' as ServiceType,
      title: t.serviceImage,
      icon: ImageIcon,
      iconBg: 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-500/30',
      hoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-500/70 hover:shadow-emerald-500/10',
    },
    {
      id: 'research' as ServiceType,
      title: t.serviceResearch,
      icon: GraduationCap,
      iconBg: 'bg-purple-500/10 dark:bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/20 dark:border-purple-500/30',
      hoverBorder: 'hover:border-purple-400 dark:hover:border-purple-500/70 hover:shadow-purple-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3 sm:gap-3.5 my-6">
      {services.map((srv) => {
        const Icon = srv.icon;
        const isSelected = activeService === srv.id;

        return (
          <button
            key={srv.id}
            onClick={() => onSelectService(srv.id)}
            className={`relative flex flex-col items-center justify-center p-4 sm:p-4 rounded-2xl bg-white dark:bg-slate-900 border text-center transition-all duration-200 group shadow-xs cursor-pointer ${
              isSelected
                ? 'border-blue-600 dark:border-blue-500 ring-2 ring-blue-600/20 dark:ring-blue-500/30 shadow-md'
                : `border-slate-200/90 dark:border-slate-800 ${srv.hoverBorder} hover:shadow-md dark:hover:bg-slate-800/70 hover:-translate-y-0.5`
            }`}
          >
            {srv.badge && (
              <span className="absolute top-2 end-2 text-[9px] font-black px-1.5 py-0.5 rounded-md bg-cyan-600 text-white shadow-xs">
                {srv.badge}
              </span>
            )}
            {/* Round / Soft-square colored icon */}
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${srv.iconBg}`}>
              <Icon className="w-6 h-6" />
            </div>

            {/* Label */}
            <span className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              {srv.title}
            </span>
          </button>
        );
      })}
    </div>
  );
};
