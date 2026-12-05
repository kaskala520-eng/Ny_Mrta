import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  GraduationCap,
  Loader2,
  MessageSquare,
  Search,
  Send,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import {
  PublicStudyPartner,
  StudyPartnerChatMessage,
  StudyPartnerPrefs,
  StudyPartnerRequest,
  StudyProfile,
  User,
  isLoggedInAccount,
} from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  STUDY_COUNTRIES,
  formatStudyCountryName,
  formatStudyGradeLabel,
  getGradesForCountry,
  getStudyRoomId,
  matchStudyPartners,
  normalizeGradeIndex,
  validateAgeVsStudyStage,
} from '../../utils/studyProfileData';
import { getRegisteredUsers } from '../../utils/adminTracking';
import { AuthRequiredDialog } from '../modals/AuthRequiredDialog';

export interface StudyPartnerWorkspaceProps {
  isActive: boolean;
  studentUser?: User | null;
  onUpdateUser?: (user: User) => void;
  onRequireAuth?: (mode?: 'login' | 'register') => void;
  onOpenRoboCon?: () => void;
  onClose?: () => void;
  embedded?: boolean;
}

interface ChatRoomThread {
  roomId: string;
  partnerId: string;
  title: string;
  subtitle: string;
  isGroup?: boolean;
  isOnline?: boolean;
  statusLabel?: string;
}

interface StudyPartnerUiText {
  isAr: boolean;
  windowTitle: string;
  windowSubtitle: string;
  findTab: string;
  chatTab: string;
  openRoboConBtn: string;
  closeLabel: string;
  signInBanner: string;
  signInBtn: string;
  createAccountBtn: string;
  myProfileTitle: string;
  countryLabel: string;
  ageLabel: string;
  gradeLabel: string;
  saveProfileBtn: string;
  profileSavedMsg: string;
  savedSummaryTitle: string;
  partnerPrefsTitle: string;
  q1YourGender: string;
  q2PartnerGender: string;
  q3MatchScope: string;
  girlLabel: string;
  boyLabel: string;
  eitherLabel: string;
  sameGradeLabel: string;
  anyGradeLabel: string;
  findPartnersBtn: string;
  saveProfileFirstHint: string;
  incomingTitle: string;
  acceptAndChatBtn: string;
  declineBtn: string;
  matchingTitle: string;
  noMatchesTitle: string;
  noMatchesDesc: string;
  requestStudyBtn: string;
  requestSentBtn: string;
  acceptedLabel: string;
  openChatBtn: string;
  requestSentToast: (name: string) => string;
  ageUnit: string;
  registeredMemberLabel: string;
  onlineLabel: string;
  offlineLabel: string;
  chatSidebarTitle: string;
  studyLoungeTitle: string;
  studyLoungeSub: string;
  wsConnectedLabel: string;
  wsConnectingLabel: string;
  chatEmptyTitle: string;
  chatEmptyDesc: string;
  chatPlaceholder: string;
  sendBtn: string;
  youLabel: string;
  wantsToStudyLabel: string;
}

function getStudyPartnerUi(lang: string): StudyPartnerUiText {
  const isAr = lang === 'ar';
  if (isAr) {
    return {
      isAr: true,
      windowTitle: 'شريك دراستي',
      windowSubtitle: 'مطابقة الطلاب حسب المرحلة والبلد والتفضيلات مع دردشة دراسة مباشرة',
      findTab: 'البحث والمطابقة',
      chatTab: 'دردشة الدراسة',
      openRoboConBtn: 'روبوكون',
      closeLabel: 'إغلاق نافذة شريك دراستي',
      signInBanner: 'سجل دخول بالايميل اولا حتى تستخدم شريك دراستي',
      signInBtn: 'تسجيل دخول',
      createAccountBtn: 'انشاء حساب جديد',
      myProfileTitle: 'ملفي الدراسي',
      countryLabel: 'البلد',
      ageLabel: 'العمر',
      gradeLabel: 'المرحلة الدراسية',
      saveProfileBtn: 'حفظ ملفي الدراسي',
      profileSavedMsg: 'تم حفظ ملفك الدراسي بنجاح وتحديث قائمة المطابقة.',
      savedSummaryTitle: 'ملفك الدراسي المحفوظ',
      partnerPrefsTitle: 'تفضيلات شريك الدراسة',
      q1YourGender: 'انت بنت او ولد؟',
      q2PartnerGender: 'ماذا تريد شريك دراستك؟',
      q3MatchScope: 'هل تريد شريك دراسة من نفس مرحلتك الدراسية فقط، ام من اي مرحلة؟',
      girlLabel: 'بنت',
      boyLabel: 'ولد',
      eitherLabel: 'لا يهم',
      sameGradeLabel: 'نفس مرحلتي فقط',
      anyGradeLabel: 'اي مرحلة',
      findPartnersBtn: 'ابحث عن شريك دراسة',
      saveProfileFirstHint: 'اختر بياناتك وتفضيلاتك ثم اضغط بحث لعرض الطلاب المطابقين.',
      incomingTitle: 'طلبات الدراسة الواردة',
      acceptAndChatBtn: 'قبول وبدء الدردشة',
      declineBtn: 'رفض',
      matchingTitle: 'الطلاب المقترحون المطابقون لتفضيلاتك',
      noMatchesTitle: 'لا يوجد طلاب مطابقون حالياً',
      noMatchesDesc: 'جرّب اختيار "لا يهم" أو "أي مرحلة" لتوسيع النتائج.',
      requestStudyBtn: 'اطلب دراسة معه',
      requestSentBtn: 'تم إرسال الطلب ✓',
      acceptedLabel: 'شريك دراسة مقبول ✓',
      openChatBtn: 'فتح الدردشة',
      requestSentToast: (name) => `تم إرسال طلب دراسة إلى ${name} بنجاح.`,
      ageUnit: 'سنة',
      registeredMemberLabel: 'حساب مسجل',
      onlineLabel: 'متصل الآن',
      offlineLabel: 'غير متصل',
      chatSidebarTitle: 'محادثات شركاء الدراسة',
      studyLoungeTitle: 'غرفة الدراسة الجماعية',
      studyLoungeSub: 'نقاش مفتوح بين الطلاب المسجلين',
      wsConnectedLabel: 'اتصال مباشر',
      wsConnectingLabel: 'جاري الاتصال...',
      chatEmptyTitle: 'ابدأ محادثة الدراسة',
      chatEmptyDesc: 'اكتب رسالتك هنا للتنسيق مع شريك دراستك حول المواد والملخصات والاختبارات.',
      chatPlaceholder: 'اكتب رسالة لشريك دراستك...',
      sendBtn: 'إرسال',
      youLabel: 'أنت',
      wantsToStudyLabel: 'يريد الدراسة معك',
    };
  }

  return {
    isAr: false,
    windowTitle: 'Study Partner',
    windowSubtitle: 'Match with fellow students by stage, country & preferences with live study chat',
    findTab: 'Match & Profile',
    chatTab: 'Study Chat',
    openRoboConBtn: 'RoboCon',
    closeLabel: 'Close Study Partner window',
    signInBanner: 'Sign in with email first to use Study Partner',
    signInBtn: 'Sign In',
    createAccountBtn: 'Create New Account',
    myProfileTitle: 'My Study Profile',
    countryLabel: 'Country',
    ageLabel: 'Age',
    gradeLabel: 'Grade / Stage',
    saveProfileBtn: 'Save My Study Profile',
    profileSavedMsg: 'Your study profile has been saved and matching results updated.',
    savedSummaryTitle: 'Saved Study Profile',
    partnerPrefsTitle: 'Study Partner Preferences',
    q1YourGender: 'Are you a girl or a boy?',
    q2PartnerGender: 'Who do you want as your study partner?',
    q3MatchScope: 'Do you want a study partner from your same grade only, or any grade?',
    girlLabel: 'Girl',
    boyLabel: 'Boy',
    eitherLabel: 'Either',
    sameGradeLabel: 'Same Grade Only',
    anyGradeLabel: 'Any Grade',
    findPartnersBtn: 'Find Study Partners',
    saveProfileFirstHint: 'Set your profile and preferences, then search to see matching students.',
    incomingTitle: 'Incoming Study Requests',
    acceptAndChatBtn: 'Accept & Chat',
    declineBtn: 'Decline',
    matchingTitle: 'Suggested Matching Students',
    noMatchesTitle: 'No matching students right now',
    noMatchesDesc: 'Try selecting "Either" or "Any Grade" to broaden your match results.',
    requestStudyBtn: 'Request Study Session',
    requestSentBtn: 'Request Sent ✓',
    acceptedLabel: 'Accepted Study Partner ✓',
    openChatBtn: 'Open Chat',
    requestSentToast: (name) => `Study request sent to ${name}.`,
    ageUnit: 'yrs',
    registeredMemberLabel: 'Registered member',
    onlineLabel: 'Online',
    offlineLabel: 'Offline',
    chatSidebarTitle: 'Study Partner Chats',
    studyLoungeTitle: 'Group Study Lounge',
    studyLoungeSub: 'Open discussion room for signed-in students',
    wsConnectedLabel: 'Live connected',
    wsConnectingLabel: 'Connecting...',
    chatEmptyTitle: 'Start a study conversation',
    chatEmptyDesc: 'Send a message to coordinate topics, summaries, or practice quizzes with your study partner.',
    chatPlaceholder: 'Write a message to your study partner...',
    sendBtn: 'Send',
    youLabel: 'You',
    wantsToStudyLabel: 'wants to study with you',
  };
}

export const StudyPartnerWorkspace: React.FC<StudyPartnerWorkspaceProps> = ({
  isActive,
  studentUser = null,
  onUpdateUser,
  onRequireAuth,
  onOpenRoboCon,
  onClose,
  embedded = false,
}) => {
  const { language: appLanguage } = useLanguage();
  const ui = useMemo(() => getStudyPartnerUi(appLanguage), [appLanguage]);
  const isSignedIn = isLoggedInAccount(studentUser);
  const currentUserId = studentUser?.id || '';

  const [activeTab, setActiveTab] = useState<'match' | 'chat'>('match');
  const [localAuthDialogOpen, setLocalAuthDialogOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Study Profile state
  const [profileCountry, setProfileCountry] = useState<string>(
    () => studentUser?.studyProfile?.country || studentUser?.countryCode || 'IQ'
  );
  const [profileAge, setProfileAge] = useState<number>(
    () => studentUser?.studyProfile?.age || 17
  );
  const [profileGrade, setProfileGrade] = useState<string>(() => {
    if (studentUser?.studyProfile?.grade) return studentUser.studyProfile.grade;
    const grades = getGradesForCountry(studentUser?.countryCode || 'IQ');
    return grades[11]?.value || grades[0]?.value || 'السادس الإعدادي';
  });
  const [myGender, setMyGender] = useState<'female' | 'male'>(
    () => studentUser?.studyPartnerPrefs?.gender || 'male'
  );
  const [wantedPartnerGender, setWantedPartnerGender] = useState<'female' | 'male' | 'any'>(
    () => studentUser?.studyPartnerPrefs?.preferredPartnerGender || 'any'
  );
  const [matchScope, setMatchScope] = useState<'same_grade' | 'any_grade'>(
    () => studentUser?.studyPartnerPrefs?.matchScope || 'same_grade'
  );
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSearchingPartners, setIsSearchingPartners] = useState(false);
  const [matchedPartners, setMatchedPartners] = useState<PublicStudyPartner[]>([]);
  const [serverAgeWarning, setServerAgeWarning] = useState<string | null>(null);
  const [serverStageGuidance, setServerStageGuidance] = useState<string | null>(null);

  // Requests & Real-time WebSocket Chat state
  const [incomingRequests, setIncomingRequests] = useState<StudyPartnerRequest[]>([]);
  const [outgoingRequests, setOutgoingRequests] = useState<StudyPartnerRequest[]>([]);
  const [acceptedRequests, setAcceptedRequests] = useState<StudyPartnerRequest[]>([]);
  const [onlineUserIds, setOnlineUserIds] = useState<Record<string, boolean>>({});
  const [wsConnected, setWsConnected] = useState(false);

  const [activeRoomId, setActiveRoomId] = useState<string>('study_lounge');
  const [messagesByRoom, setMessagesByRoom] = useState<Record<string, StudyPartnerChatMessage[]>>({});
  const [chatInput, setChatInput] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const activeRoomRef = useRef<string>(activeRoomId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    activeRoomRef.current = activeRoomId;
  }, [activeRoomId]);

  const ensureLoggedIn = useCallback((): boolean => {
    if (isLoggedInAccount(studentUser)) {
      return true;
    }
    setLocalAuthDialogOpen(true);
    return false;
  }, [studentUser]);

  // Sync user study profile when user changes
  useEffect(() => {
    if (studentUser?.studyProfile) {
      setProfileCountry(studentUser.studyProfile.country || 'IQ');
      setProfileAge(studentUser.studyProfile.age || 17);
      setProfileGrade(studentUser.studyProfile.grade);
    }
    if (studentUser?.studyPartnerPrefs) {
      setMyGender(studentUser.studyPartnerPrefs.gender);
      setWantedPartnerGender(studentUser.studyPartnerPrefs.preferredPartnerGender);
      setMatchScope(studentUser.studyPartnerPrefs.matchScope);
    }
  }, [studentUser?.id, studentUser?.studyProfile, studentUser?.studyPartnerPrefs]);

  const availableGrades = useMemo(() => getGradesForCountry(profileCountry), [profileCountry]);

  // Instant client validation + server/Gemini validation for Age vs Stage mismatch
  const instantAgeMismatch = useMemo(
    () => validateAgeVsStudyStage(profileCountry, profileAge, profileGrade, ui.isAr),
    [profileCountry, profileAge, profileGrade, ui.isAr]
  );

  useEffect(() => {
    if (!isActive || !isSignedIn) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        const resp = await fetch('/api/study-partners/suggest-stages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUserId,
            country: profileCountry,
            age: profileAge,
            grade: profileGrade,
            language: ui.isAr ? 'ar' : 'en',
          }),
        });
        if (!resp.ok || cancelled) return;
        const data = await resp.json();
        if (cancelled) return;
        setServerAgeWarning(data?.ageMismatchWarning || null);
        setServerStageGuidance(data?.stageGuidance || null);
      } catch {
        if (!cancelled) {
          setServerAgeWarning(null);
        }
      }
    }, 320);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [isActive, isSignedIn, currentUserId, profileCountry, profileAge, profileGrade, ui.isAr]);

  const displayedAgeMismatch = serverAgeWarning || instantAgeMismatch;

  const handleCountryChange = (nextCountry: string) => {
    const prevIdx = normalizeGradeIndex(profileCountry, profileGrade);
    setProfileCountry(nextCountry);
    const nextGrades = getGradesForCountry(nextCountry);
    const aligned =
      prevIdx >= 0 && nextGrades[prevIdx]
        ? nextGrades[prevIdx].value
        : nextGrades[11]?.value || nextGrades[0]?.value || '';
    setProfileGrade(aligned);
  };

  // Load incoming/outgoing study requests from server
  const refreshRequests = useCallback(async () => {
    if (!isSignedIn || !currentUserId) return;
    try {
      const resp = await fetch(`/api/study-partners/requests?userId=${encodeURIComponent(currentUserId)}`);
      if (!resp.ok) return;
      const data = await resp.json();
      if (data?.success) {
        setIncomingRequests(Array.isArray(data.incoming) ? data.incoming : []);
        setOutgoingRequests(Array.isArray(data.outgoing) ? data.outgoing : []);
        setAcceptedRequests(Array.isArray(data.accepted) ? data.accepted : []);
      }
    } catch {
      // ignore offline
    }
  }, [isSignedIn, currentUserId]);

  // Matching algorithm execution against registered users + curated peers
  const runPartnerMatching = useCallback(
    async (customProfile?: StudyProfile, customPrefs?: StudyPartnerPrefs) => {
      if (!isSignedIn || !currentUserId) return;
      setIsSearchingPartners(true);

      const myProfile: StudyProfile = customProfile || {
        country: profileCountry,
        age: Math.min(80, Math.max(8, Number(profileAge) || 17)),
        grade: profileGrade,
      };
      const prefs: StudyPartnerPrefs = customPrefs || {
        gender: myGender,
        preferredPartnerGender: wantedPartnerGender,
        matchScope,
      };

      const localUsers: PublicStudyPartner[] = [];
      for (const u of getRegisteredUsers()) {
        if (!u || u.id === currentUserId || !u.studyProfile?.grade || !u.studyPartnerPrefs?.gender) continue;
        localUsers.push({
          id: u.id,
          name: u.name,
          age: u.studyProfile.age,
          country: u.studyProfile.country,
          grade: u.studyProfile.grade,
          gender: u.studyPartnerPrefs.gender,
          isRegisteredUser: true,
        });
      }

      let serverPeers: PublicStudyPartner[] = [];
      try {
        const resp = await fetch('/api/study-partners/match', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentUserId,
            myProfile,
            prefs,
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (Array.isArray(data?.partners)) {
            serverPeers = data.partners;
          }
        }
      } catch {
        // fallback cleanly
      }

      const merged = matchStudyPartners({
        currentUserId,
        myProfile,
        prefs,
        extraPublicPool: [...serverPeers, ...localUsers],
      }).map((p) => ({
        ...p,
        isOnline: Boolean(p.isOnline || onlineUserIds[p.id]),
      }));

      setMatchedPartners(merged);
      setIsSearchingPartners(false);
    },
    [
      isSignedIn,
      currentUserId,
      profileCountry,
      profileAge,
      profileGrade,
      myGender,
      wantedPartnerGender,
      matchScope,
      onlineUserIds,
    ]
  );

  // Initial load when workspace opens & user is signed in
  useEffect(() => {
    if (!isActive || !isSignedIn) return;
    void refreshRequests();
    void runPartnerMatching();
  }, [isActive, isSignedIn]); // eslint-disable-line react-hooks/exhaustive-deps

  // Idempotent message append helper
  const mergeRoomMessages = useCallback((roomId: string, incoming: StudyPartnerChatMessage[]) => {
    setMessagesByRoom((prev) => {
      const existing = prev[roomId] || [];
      const seen = new Set(existing.map((m) => m.id));
      const merged = [...existing];
      let changed = false;
      for (const msg of incoming) {
        if (!msg || !msg.id || seen.has(msg.id)) continue;
        seen.add(msg.id);
        merged.push(msg);
        changed = true;
      }
      if (!changed) return prev;
      merged.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      return { ...prev, [roomId]: merged };
    });
  }, []);

  // Load HTTP chat history for active room
  const fetchRoomHistory = useCallback(
    async (roomId: string) => {
      if (!roomId || !isSignedIn) return;
      try {
        const resp = await fetch(`/api/study-partners/chat/${encodeURIComponent(roomId)}`);
        if (!resp.ok) return;
        const data = await resp.json();
        if (Array.isArray(data?.messages)) {
          mergeRoomMessages(roomId, data.messages);
        }
      } catch {
        // ignore network hiccup
      }
    },
    [isSignedIn, mergeRoomMessages]
  );

  // Real-time WebSocket lifecycle for Study Partner chat & presence
  useEffect(() => {
    if (!isActive || !isSignedIn || !currentUserId) return;

    let cancelled = false;
    let attempt = 0;

    const connectWs = () => {
      if (cancelled) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/ws/study-chat`;

      try {
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (cancelled) {
            ws.close();
            return;
          }
          attempt = 0;
          setWsConnected(true);
          ws.send(
            JSON.stringify({
              type: 'auth',
              userId: currentUserId,
              userName: studentUser?.name || 'Student',
            })
          );
          ws.send(
            JSON.stringify({
              type: 'room:join',
              roomId: activeRoomRef.current,
            })
          );
        };

        ws.onmessage = (ev) => {
          try {
            const evt = JSON.parse(ev.data);
            if (!evt || typeof evt.type !== 'string') return;

            if (evt.type === 'presence:list' && Array.isArray(evt.onlineUserIds)) {
              const map: Record<string, boolean> = {};
              for (const uid of evt.onlineUserIds) {
                map[String(uid)] = true;
              }
              setOnlineUserIds(map);
            } else if (evt.type === 'presence:update' && evt.userId) {
              setOnlineUserIds((prev) => ({
                ...prev,
                [String(evt.userId)]: Boolean(evt.isOnline),
              }));
            } else if (evt.type === 'room:history' && evt.roomId && Array.isArray(evt.messages)) {
              mergeRoomMessages(evt.roomId, evt.messages);
            } else if (evt.type === 'chat:message' && evt.roomId && evt.message) {
              mergeRoomMessages(evt.roomId, [evt.message]);
            } else if (evt.type === 'study:request' || evt.type === 'study:request_updated') {
              void refreshRequests();
            }
          } catch {
            // ignore malformed frame
          }
        };

        ws.onclose = () => {
          setWsConnected(false);
          if (cancelled) return;
          const delay = Math.min(5000, 800 * Math.pow(1.5, attempt));
          attempt += 1;
          reconnectTimerRef.current = window.setTimeout(connectWs, delay);
        };

        ws.onerror = () => {
          // onclose handles reconnect cleanly
        };
      } catch {
        setWsConnected(false);
      }
    };

    connectWs();

    return () => {
      cancelled = true;
      if (reconnectTimerRef.current) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setWsConnected(false);
    };
  }, [isActive, isSignedIn, currentUserId, studentUser?.name, mergeRoomMessages, refreshRequests]);

  // Whenever activeRoomId changes, join room via WS and fetch server history
  useEffect(() => {
    if (!isActive || !isSignedIn || !activeRoomId) return;
    void fetchRoomHistory(activeRoomId);
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'room:join', roomId: activeRoomId }));
    }
  }, [isActive, isSignedIn, activeRoomId, fetchRoomHistory]);

  const activeMessages = useMemo(
    () => messagesByRoom[activeRoomId] || [],
    [messagesByRoom, activeRoomId]
  );

  useEffect(() => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeMessages.length, activeTab, activeRoomId]);

  const handleSaveStudyProfile = async () => {
    if (!ensureLoggedIn() || !studentUser) return;
    setIsSavingProfile(true);
    const nextProfile: StudyProfile = {
      country: profileCountry,
      age: Math.min(80, Math.max(8, Number(profileAge) || 17)),
      grade: profileGrade,
    };
    const nextPrefs: StudyPartnerPrefs = {
      gender: myGender,
      preferredPartnerGender: wantedPartnerGender,
      matchScope,
    };

    try {
      const resp = await fetch('/api/study-partners/profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: studentUser.id,
          name: studentUser.name,
          email: studentUser.email,
          studyProfile: nextProfile,
          studyPartnerPrefs: nextPrefs,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.user) {
          onUpdateUser?.({
            ...studentUser,
            ...data.user,
            studyProfile: nextProfile,
            studyPartnerPrefs: nextPrefs,
            isAuthenticated: true,
          });
        }
      } else {
        onUpdateUser?.({
          ...studentUser,
          studyProfile: nextProfile,
          studyPartnerPrefs: nextPrefs,
        });
      }
      setStatusNotice(ui.profileSavedMsg);
    } catch {
      onUpdateUser?.({
        ...studentUser,
        studyProfile: nextProfile,
        studyPartnerPrefs: nextPrefs,
      });
      setStatusNotice(ui.profileSavedMsg);
    } finally {
      setIsSavingProfile(false);
    }

    await runPartnerMatching(nextProfile, nextPrefs);
  };

  const handleFindStudyPartners = async () => {
    if (!ensureLoggedIn() || !studentUser) return;
    const myProfile: StudyProfile = {
      country: profileCountry,
      age: Math.min(80, Math.max(8, Number(profileAge) || 17)),
      grade: profileGrade,
    };
    const prefs: StudyPartnerPrefs = {
      gender: myGender,
      preferredPartnerGender: wantedPartnerGender,
      matchScope,
    };
    onUpdateUser?.({
      ...studentUser,
      studyProfile: myProfile,
      studyPartnerPrefs: prefs,
    });
    await runPartnerMatching(myProfile, prefs);
  };

  const handleRequestStudySession = async (partner: PublicStudyPartner) => {
    if (!ensureLoggedIn() || !studentUser) return;
    const roomId = getStudyRoomId(studentUser.id, partner.id);

    try {
      const resp = await fetch('/api/study-partners/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromUserId: studentUser.id,
          fromName: studentUser.name,
          fromCountry: profileCountry,
          fromAge: profileAge,
          fromGrade: profileGrade,
          toPartnerId: partner.id,
          toPartnerName: partner.name,
          toCountry: partner.country,
          toAge: partner.age,
          toGrade: partner.grade,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.request) {
          setOutgoingRequests((prev) => {
            const exists = prev.some((r) => r.id === data.request.id);
            return exists ? prev : [data.request, ...prev];
          });
          if (data.request.status === 'accepted') {
            setAcceptedRequests((prev) => {
              const exists = prev.some((r) => r.id === data.request.id);
              return exists ? prev : [data.request, ...prev];
            });
          }
        }
      }
      setStatusNotice(ui.requestSentToast(partner.name));
      void refreshRequests();
    } catch {
      const fallbackReq: StudyPartnerRequest = {
        id: `sr_local_${Date.now()}`,
        fromUserId: studentUser.id,
        fromName: studentUser.name,
        fromCountry: profileCountry,
        fromAge: profileAge,
        fromGrade: profileGrade,
        toPartnerId: partner.id,
        toPartnerName: partner.name,
        toCountry: partner.country,
        toAge: partner.age,
        toGrade: partner.grade,
        status: 'pending',
        roomId,
        createdAt: new Date().toISOString(),
      };
      setOutgoingRequests((prev) => [fallbackReq, ...prev]);
      setStatusNotice(ui.requestSentToast(partner.name));
    }
  };

  const handleRespondToRequest = async (reqItem: StudyPartnerRequest, action: 'accept' | 'decline') => {
    if (!ensureLoggedIn() || !studentUser) return;
    try {
      const resp = await fetch('/api/study-partners/request/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: reqItem.id,
          userId: studentUser.id,
          action,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        await refreshRequests();
        if (action === 'accept' && data?.request?.roomId) {
          setActiveRoomId(data.request.roomId);
          setActiveTab('chat');
        }
      }
    } catch {
      setIncomingRequests((prev) => prev.filter((r) => r.id !== reqItem.id));
    }
  };

  const openChatWithPartner = (partnerId: string) => {
    if (!ensureLoggedIn() || !studentUser) return;
    const roomId = getStudyRoomId(studentUser.id, partnerId);
    setActiveRoomId(roomId);
    setActiveTab('chat');
  };

  const chatThreads = useMemo<ChatRoomThread[]>(() => {
    const threads: ChatRoomThread[] = [
      {
        roomId: 'study_lounge',
        partnerId: 'study_lounge',
        title: ui.studyLoungeTitle,
        subtitle: ui.studyLoungeSub,
        isGroup: true,
        isOnline: wsConnected,
      },
    ];
    const seenRooms = new Set<string>(['study_lounge']);

    const pushPartnerThread = (
      partnerId: string,
      name: string,
      country?: string,
      grade?: string,
      statusLabel?: string
    ) => {
      if (!partnerId || !currentUserId || partnerId === currentUserId) return;
      const roomId = getStudyRoomId(currentUserId, partnerId);
      if (seenRooms.has(roomId)) return;
      seenRooms.add(roomId);
      const cLabel = country ? formatStudyCountryName(country, ui.isAr) : '';
      const gLabel = grade ? formatStudyGradeLabel(country || 'IQ', grade, ui.isAr) : '';
      const subParts = [cLabel, gLabel].filter(Boolean);
      threads.push({
        roomId,
        partnerId,
        title: name,
        subtitle: subParts.join(' · ') || ui.windowTitle,
        isOnline: Boolean(onlineUserIds[partnerId]),
        statusLabel,
      });
    };

    for (const r of acceptedRequests) {
      const otherIsFrom = r.fromUserId !== currentUserId;
      pushPartnerThread(
        otherIsFrom ? r.fromUserId : r.toPartnerId,
        otherIsFrom ? r.fromName : r.toPartnerName,
        otherIsFrom ? r.fromCountry : r.toCountry,
        otherIsFrom ? r.fromGrade : r.toGrade,
        ui.acceptedLabel
      );
    }

    for (const r of outgoingRequests) {
      if (r.status === 'declined') continue;
      pushPartnerThread(
        r.toPartnerId,
        r.toPartnerName,
        r.toCountry,
        r.toGrade,
        r.status === 'accepted' ? ui.acceptedLabel : ui.requestSentBtn
      );
    }

    for (const p of matchedPartners) {
      if (p.isRegisteredUser && !seenRooms.has(getStudyRoomId(currentUserId, p.id))) {
        pushPartnerThread(p.id, p.name, p.country, p.grade);
      }
    }

    return threads;
  }, [
    ui,
    wsConnected,
    currentUserId,
    acceptedRequests,
    outgoingRequests,
    matchedPartners,
    onlineUserIds,
  ]);

  const activeThread = useMemo(
    () => chatThreads.find((t) => t.roomId === activeRoomId) || chatThreads[0],
    [chatThreads, activeRoomId]
  );

  const handleSendChatMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!ensureLoggedIn() || !studentUser) return;
    const text = chatInput.trim();
    if (!text || isSendingChat) return;

    const targetRoom = activeThread?.roomId || activeRoomId || 'study_lounge';
    const recipientId = activeThread?.partnerId || 'study_lounge';
    const msgId = `sc_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const optimisticMsg: StudyPartnerChatMessage = {
      id: msgId,
      roomId: targetRoom,
      senderId: studentUser.id,
      senderName: studentUser.name,
      recipientId,
      content: text,
      createdAt: new Date().toISOString(),
    };

    setChatInput('');
    mergeRoomMessages(targetRoom, [optimisticMsg]);

    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(
        JSON.stringify({
          type: 'chat:send',
          id: msgId,
          roomId: targetRoom,
          senderId: studentUser.id,
          senderName: studentUser.name,
          recipientId,
          content: text,
        })
      );
      return;
    }

    setIsSendingChat(true);
    try {
      const resp = await fetch('/api/study-partners/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(optimisticMsg),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.message) {
          mergeRoomMessages(targetRoom, [data.message]);
        }
      }
    } catch {
      // optimistic visible
    } finally {
      setIsSendingChat(false);
    }
  };

  return (
    <div
      dir={ui.isAr ? 'rtl' : 'ltr'}
      className={`flex-1 flex flex-col min-h-0 bg-white ${ui.isAr ? 'text-right' : 'text-left'}`}
    >
      {/* Header / Sub-Navigation */}
      <header
        className={`px-4 sm:px-6 ${embedded ? 'py-2.5' : 'py-3.5'} border-b border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shrink-0`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
            <Users className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight truncate">
              {ui.windowTitle}
            </h2>
            <p className="text-xs text-slate-500 truncate hidden sm:block">
              {ui.windowSubtitle}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('match')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'match'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Search className="w-3.5 h-3.5" />
              <span>{ui.findTab}</span>
              {incomingRequests.length > 0 && (
                <span className="text-[11px] font-bold text-rose-600 tabular-nums">
                  ({incomingRequests.length})
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!ensureLoggedIn()) return;
                setActiveTab('chat');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{ui.chatTab}</span>
            </button>
          </div>

          {!embedded && onOpenRoboCon && (
            <button
              type="button"
              onClick={onOpenRoboCon}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-700 whitespace-nowrap cursor-pointer"
            >
              <Bot className="w-3.5 h-3.5 text-blue-600" />
              <span>{ui.openRoboConBtn}</span>
            </button>
          )}

          {!embedded && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer shrink-0"
              aria-label={ui.closeLabel}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Signed-out Guard Strip */}
      {!isSignedIn && (
        <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-extrabold text-amber-900">{ui.signInBanner}</span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onRequireAuth?.('login')}
              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-extrabold whitespace-nowrap cursor-pointer"
            >
              {ui.signInBtn}
            </button>
            <button
              type="button"
              onClick={() => onRequireAuth?.('register')}
              className="px-3 py-1.5 rounded-lg bg-white border border-amber-300 text-amber-900 hover:bg-amber-100 font-extrabold whitespace-nowrap cursor-pointer"
            >
              {ui.createAccountBtn}
            </button>
          </div>
        </div>
      )}

      {/* Notice Banner */}
      {statusNotice && (
        <div className="px-4 py-2 bg-blue-50 border-b border-blue-100 flex items-center justify-between text-xs font-semibold text-blue-800">
          <span>{statusNotice}</span>
          <button
            type="button"
            onClick={() => setStatusNotice(null)}
            className="p-0.5 hover:bg-blue-100 rounded cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {activeTab === 'match' ? (
        <div className="flex-1 overflow-y-auto bg-slate-50/70 px-4 sm:px-8 py-6">
          <div className="max-w-5xl mx-auto space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Card 1: My Study Profile */}
              <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <UserCheck className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">{ui.myProfileTitle}</h3>
                </div>

                {/* Country */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-slate-700">
                    {ui.countryLabel}
                  </label>
                  <select
                    value={profileCountry}
                    onChange={(e) => handleCountryChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer"
                  >
                    {STUDY_COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {ui.isAr ? c.nameAr : c.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Age */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-slate-700">
                    {ui.ageLabel}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={80}
                    value={profileAge}
                    onChange={(e) => setProfileAge(Number(e.target.value) || 17)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 tabular-nums focus:outline-none focus:border-blue-500 focus:bg-white"
                  />
                </div>

                {/* Grade / Stage */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-extrabold text-slate-700">
                    {ui.gradeLabel}
                  </label>
                  <select
                    value={profileGrade}
                    onChange={(e) => setProfileGrade(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-bold text-slate-900 focus:outline-none focus:border-blue-500 focus:bg-white cursor-pointer"
                  >
                    {availableGrades.map((g) => (
                      <option key={g.value} value={g.value}>
                        {ui.isAr ? g.labelAr : g.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Age-vs-Stage mismatch alert */}
                {displayedAgeMismatch && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <span>{displayedAgeMismatch}</span>
                  </div>
                )}

                {serverStageGuidance && !displayedAgeMismatch && (
                  <div className="text-[11px] text-slate-500 font-semibold">
                    {serverStageGuidance}
                  </div>
                )}

                <button
                  type="button"
                  disabled={isSavingProfile}
                  onClick={() => void handleSaveStudyProfile()}
                  className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {isSavingProfile ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>{ui.saveProfileBtn}</span>
                </button>

                {isSignedIn && studentUser?.studyProfile && (
                  <div className="pt-2 border-t border-slate-100 space-y-1">
                    <div className="text-xs font-extrabold text-blue-800">
                      {ui.savedSummaryTitle}
                    </div>
                    <div className="text-xs font-semibold text-slate-700 flex flex-wrap items-center gap-2">
                      <span>{studentUser.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatStudyCountryName(studentUser.studyProfile.country, ui.isAr)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {studentUser.studyProfile.age} {ui.ageUnit}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {formatStudyGradeLabel(
                          studentUser.studyProfile.country,
                          studentUser.studyProfile.grade,
                          ui.isAr
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </section>

              {/* Card 2: Study Partner Preferences */}
              <section className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {ui.partnerPrefsTitle}
                  </h3>
                </div>

                {/* Q1 */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-700">{ui.q1YourGender}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'female', label: ui.girlLabel },
                        { id: 'male', label: ui.boyLabel },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMyGender(opt.id)}
                        className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-colors whitespace-nowrap cursor-pointer ${
                          myGender === opt.id
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q2 */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-700">
                    {ui.q2PartnerGender}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { id: 'female', label: ui.girlLabel },
                        { id: 'male', label: ui.boyLabel },
                        { id: 'any', label: ui.eitherLabel },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setWantedPartnerGender(opt.id)}
                        className={`py-2 px-2.5 rounded-xl text-xs font-extrabold border transition-colors whitespace-nowrap cursor-pointer ${
                          wantedPartnerGender === opt.id
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Q3 */}
                <div className="space-y-2">
                  <div className="text-xs font-extrabold text-slate-700">{ui.q3MatchScope}</div>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'same_grade', label: ui.sameGradeLabel },
                        { id: 'any_grade', label: ui.anyGradeLabel },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMatchScope(opt.id)}
                        className={`py-2 px-3 rounded-xl text-xs font-extrabold border transition-colors whitespace-nowrap cursor-pointer ${
                          matchScope === opt.id
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isSearchingPartners}
                  onClick={() => void handleFindStudyPartners()}
                  className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  {isSearchingPartners ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  <span>{ui.findPartnersBtn}</span>
                </button>

                <p className="text-[11px] text-slate-500 text-center">
                  {ui.saveProfileFirstHint}
                </p>
              </section>
            </div>

            {/* Incoming Study Requests */}
            {isSignedIn && incomingRequests.length > 0 && (
              <section className="space-y-3">
                <h3 className="text-base font-black text-slate-900">
                  {ui.incomingTitle} ({incomingRequests.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {incomingRequests.map((reqItem) => {
                    const cLabel = reqItem.fromCountry
                      ? formatStudyCountryName(reqItem.fromCountry, ui.isAr)
                      : '';
                    const gLabel = reqItem.fromGrade
                      ? formatStudyGradeLabel(reqItem.fromCountry || 'IQ', reqItem.fromGrade, ui.isAr)
                      : '';
                    return (
                      <div
                        key={reqItem.id}
                        className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="text-sm font-black text-slate-900 truncate">
                            {reqItem.fromName}
                          </div>
                          <div className="text-xs text-slate-500 font-semibold flex flex-wrap items-center gap-1.5">
                            <span>{ui.wantsToStudyLabel}</span>
                            {reqItem.fromAge && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="tabular-nums">
                                  {reqItem.fromAge} {ui.ageUnit}
                                </span>
                              </>
                            )}
                            {cLabel && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{cLabel}</span>
                              </>
                            )}
                            {gLabel && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span>{gLabel}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => void handleRespondToRequest(reqItem, 'accept')}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold whitespace-nowrap cursor-pointer"
                          >
                            {ui.acceptAndChatBtn}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRespondToRequest(reqItem, 'decline')}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-extrabold whitespace-nowrap cursor-pointer"
                          >
                            {ui.declineBtn}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Matched Student Cards */}
            <section className="space-y-3">
              <h3 className="text-base font-black text-slate-900">
                {ui.matchingTitle} ({matchedPartners.length})
              </h3>

              {matchedPartners.length === 0 ? (
                <div className="rounded-2xl bg-white border border-slate-200 p-6 text-center space-y-1">
                  <div className="text-sm font-extrabold text-slate-900">{ui.noMatchesTitle}</div>
                  <p className="text-xs text-slate-600">{ui.noMatchesDesc}</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchedPartners.map((peer) => {
                    const outReq = outgoingRequests.find(
                      (r) => r.toPartnerId === peer.id && r.status !== 'declined'
                    );
                    const accReq = acceptedRequests.find(
                      (r) => r.fromUserId === peer.id || r.toPartnerId === peer.id
                    );
                    const isAccepted = Boolean(accReq || outReq?.status === 'accepted');
                    const isRequested = Boolean(outReq);
                    const isPeerOnline = Boolean(peer.isOnline || onlineUserIds[peer.id]);

                    const countryLabel = formatStudyCountryName(peer.country, ui.isAr);
                    const gradeLabel = formatStudyGradeLabel(peer.country, peer.grade, ui.isAr);

                    return (
                      <div
                        key={peer.id}
                        className="rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between gap-3.5"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-10 h-10 rounded-full bg-blue-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                              {peer.name.slice(0, 2).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <div className="text-sm font-black text-slate-900 truncate">
                                {peer.name}
                              </div>
                              <div className="text-xs text-slate-500 font-semibold flex flex-wrap items-center gap-1.5 tabular-nums">
                                <span>
                                  {peer.age} {ui.ageUnit}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{countryLabel}</span>
                              </div>
                            </div>
                          </div>

                          <div className="text-xs text-slate-600 font-semibold flex flex-wrap items-center gap-1.5">
                            <span>{gradeLabel}</span>
                            {peer.isRegisteredUser && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-blue-700">{ui.registeredMemberLabel}</span>
                              </>
                            )}
                            {isPeerOnline && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-emerald-700">{ui.onlineLabel}</span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isRequested || isAccepted}
                            onClick={() => void handleRequestStudySession(peer)}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold transition-colors whitespace-nowrap cursor-pointer ${
                              isAccepted || isRequested
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            {isAccepted
                              ? ui.acceptedLabel
                              : isRequested
                              ? ui.requestSentBtn
                              : ui.requestStudyBtn}
                          </button>

                          {(isRequested || isAccepted || peer.isRegisteredUser) && (
                            <button
                              type="button"
                              onClick={() => openChatWithPartner(peer.id)}
                              className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-extrabold whitespace-nowrap cursor-pointer inline-flex items-center gap-1"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-blue-600" />
                              <span>{ui.openChatBtn}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      ) : (
        /* TAB 2: REAL-TIME STUDY CHAT */
        <div className="flex-1 flex flex-col md:flex-row min-h-0 bg-white">
          <aside className="w-full md:w-72 border-b md:border-b-0 md:border-e border-slate-200 bg-slate-50/70 flex flex-col max-h-48 md:max-h-none overflow-hidden shrink-0">
            <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-700">
                {ui.chatSidebarTitle}
              </span>
              <span className="text-[11px] font-semibold text-slate-500 flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full ${
                    wsConnected ? 'bg-emerald-500' : 'bg-amber-400'
                  }`}
                />
                <span>{wsConnected ? ui.wsConnectedLabel : ui.wsConnectingLabel}</span>
              </span>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {chatThreads.map((thread) => {
                const active = thread.roomId === activeThread?.roomId;
                const lastMsg = (messagesByRoom[thread.roomId] || []).slice(-1)[0];
                return (
                  <button
                    key={thread.roomId}
                    type="button"
                    onClick={() => setActiveRoomId(thread.roomId)}
                    className={`w-full px-3 py-2.5 rounded-xl flex items-start gap-2.5 transition-colors cursor-pointer ${
                      ui.isAr ? 'text-right' : 'text-left'
                    } ${
                      active
                        ? 'bg-white border border-slate-200 shadow-2xs'
                        : 'hover:bg-slate-100 border border-transparent'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                        thread.isGroup
                          ? 'bg-emerald-600 text-white'
                          : 'bg-blue-600 text-white'
                      }`}
                    >
                      {thread.isGroup ? (
                        <Users className="w-4 h-4" />
                      ) : (
                        thread.title.slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-900 truncate">
                          {thread.title}
                        </span>
                        {!thread.isGroup && thread.isOnline && (
                          <span className="text-[10px] font-bold text-emerald-700 shrink-0">
                            {ui.onlineLabel}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate mt-0.5">
                        {lastMsg ? lastMsg.content : thread.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          <section className="flex-1 flex flex-col min-w-0 min-h-0">
            <div className="px-4 sm:px-6 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <div className="text-sm font-extrabold text-slate-900 truncate">
                  {activeThread?.title || ui.studyLoungeTitle}
                </div>
                <div className="text-xs text-slate-500 truncate">
                  {activeThread?.subtitle || ui.studyLoungeSub}
                </div>
              </div>
              {activeThread && !activeThread.isGroup && (
                <span
                  className={`text-xs font-bold shrink-0 ${
                    activeThread.isOnline ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  {activeThread.isOnline ? ui.onlineLabel : ui.offlineLabel}
                </span>
              )}
            </div>

            <div className="flex-1 overflow-y-auto bg-slate-50/50 px-4 sm:px-6 py-4 space-y-3">
              {activeMessages.length === 0 ? (
                <div className="max-w-md mx-auto py-12 text-center space-y-2">
                  <div className="w-11 h-11 mx-auto rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-extrabold text-slate-900">
                    {ui.chatEmptyTitle}
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">{ui.chatEmptyDesc}</p>
                </div>
              ) : (
                activeMessages.map((msg) => {
                  const isMine = msg.senderId === currentUserId;
                  const timeStr = new Date(msg.createdAt).toLocaleTimeString(
                    ui.isAr ? 'ar-EG' : 'en-US',
                    { hour: '2-digit', minute: '2-digit' }
                  );
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-2.5 space-y-1 ${
                          isMine
                            ? 'bg-blue-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-900'
                        }`}
                      >
                        <div
                          className={`text-[11px] font-bold flex items-center justify-between gap-3 ${
                            isMine ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          <span>{isMine ? ui.youLabel : msg.senderName}</span>
                          <span className="tabular-nums">{timeStr}</span>
                        </div>
                        <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">
                          {msg.content}
                        </p>
                        {isMine && (
                          <div className="flex justify-end">
                            <Check className="w-3 h-3 text-blue-200" />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <form
              onSubmit={(e) => void handleSendChatMessage(e)}
              className="p-3 sm:p-4 border-t border-slate-200 bg-white flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={ui.chatPlaceholder}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 focus:bg-white"
              />
              <button
                type="submit"
                disabled={!chatInput.trim() || isSendingChat}
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-extrabold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{ui.sendBtn}</span>
              </button>
            </form>
          </section>
        </div>
      )}

      {/* Email Auth Required Dialog */}
      <AuthRequiredDialog
        isOpen={localAuthDialogOpen}
        onClose={() => setLocalAuthDialogOpen(false)}
        onSelectSignIn={() => {
          setLocalAuthDialogOpen(false);
          onRequireAuth?.('login');
        }}
        onSelectRegister={() => {
          setLocalAuthDialogOpen(false);
          onRequireAuth?.('register');
        }}
      />
    </div>
  );
};
