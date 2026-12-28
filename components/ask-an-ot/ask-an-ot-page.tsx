'use client';

import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check } from 'lucide-react';
import { type FormEvent, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  QUESTION_PACKAGES,
  type AskOtPackageCode,
  type FlowStep,
  type QuestionPackage,
} from '@/components/ask-an-ot/ask-an-ot-data';
import { AskAnOtHero } from '@/components/ask-an-ot/ask-an-ot-hero';
import { AskAnOtHowItWorks } from '@/components/ask-an-ot/ask-an-ot-how-it-works';
import { QuestionPackageSelector } from '@/components/ask-an-ot/question-package-selector';
import { QuestionSubmissionForm } from '@/components/ask-an-ot/question-submission-form';
import { QuestionSubmittedCard } from '@/components/ask-an-ot/question-submitted-card';
import { browserApi } from '@/services/api/client/browser-client';

type BackendPackage = {
  code: AskOtPackageCode;
  title: string;
  subtitle: string;
  questionCount: number;
  priceUsd: number;
  perQuestionText: string;
  badge?: string;
  badgeTone?: 'intro' | 'popular';
  introOnlyOncePerCustomer?: boolean;
  eligible?: boolean;
  highlights: string[];
};

const CODE_TO_UI_ID: Record<AskOtPackageCode, string> = {
  INTRO_2: 'intro-2',
  SINGLE_1: 'single-1',
  BUNDLE_3: 'bundle-3',
  BUNDLE_5: 'bundle-5',
};

export function AskAnOtPage() {
  const stepSectionRef = useRef<HTMLElement>(null);

  const catalogQuery = useQuery({
    queryKey: ['ask-an-ot', 'packages'],
    queryFn: async () => {
      const response = await browserApi.get('/ask-an-ot/packages');
      const payload = response.data?.data ?? response.data;
      const list = Array.isArray(payload?.packages) ? (payload.packages as BackendPackage[]) : [];
      return list.map<QuestionPackage>((pkg) => ({
        id: CODE_TO_UI_ID[pkg.code] ?? pkg.code.toLowerCase(),
        code: pkg.code,
        title: pkg.title,
        subtitle: pkg.subtitle,
        questionCount: pkg.questionCount,
        price: Number(pkg.priceUsd),
        perQuestionText: pkg.perQuestionText,
        badge: pkg.badge,
        badgeTone: pkg.badgeTone,
        introOnlyOncePerCustomer: pkg.introOnlyOncePerCustomer,
        eligible: pkg.eligible ?? true,
        highlights: pkg.highlights ?? [],
      }));
    },
    retry: 1,
  });

  const packages = useMemo(
    () =>
      catalogQuery.data && catalogQuery.data.length > 0 ? catalogQuery.data : QUESTION_PACKAGES,
    [catalogQuery.data]
  );

  const [flowStep, setFlowStep] = useState<FlowStep>('select');
  const [selectedId, setSelectedId] = useState<string>(QUESTION_PACKAGES[0].id);
  const [purchasedPackage, setPurchasedPackage] = useState<QuestionPackage>(QUESTION_PACKAGES[0]);

  const [caregiverFirstName, setCaregiverFirstName] = useState('');
  const [email, setEmail] = useState('');
  const [childAgeRange, setChildAgeRange] = useState('');
  const [stateOfResidence, setStateOfResidence] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [questions, setQuestions] = useState<string[]>(['', '']);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const selectedPackage = useMemo(() => {
    const matched = packages.find((pkg) => pkg.id === selectedId);
    if (matched && matched.eligible !== false) return matched;
    return packages.find((pkg) => pkg.eligible !== false) ?? packages[0];
  }, [packages, selectedId]);

  const scrollToStepSection = () => {
    stepSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBuyNow = () => {
    setPurchasedPackage(selectedPackage);
    setQuestions(Array.from({ length: selectedPackage.questionCount }, () => ''));
    setAgreedToTerms(false);
    setFlowStep('submit');
    toast.success(
      `Demo purchase complete! You purchased ${selectedPackage.questionCount} ${selectedPackage.questionCount === 1 ? 'question' : 'questions'}.`
    );
    scrollToStepSection();
  };

  const handleQuestionChange = (index: number, value: string) => {
    setQuestions((current) => current.map((item, idx) => (idx === index ? value : item)));
  };

  const handleSubmitQuestions = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!caregiverFirstName.trim()) {
      toast.error('Please enter caregiver first name.');
      return;
    }
    if (!email.trim()) {
      toast.error('Please enter your email address.');
      return;
    }
    if (!childAgeRange) {
      toast.error('Please select your child’s age range.');
      return;
    }
    if (!stateOfResidence) {
      toast.error('Please select your state of residence.');
      return;
    }
    const emptyQuestionIndex = questions.findIndex((q) => !q.trim());
    if (emptyQuestionIndex !== -1) {
      toast.error(`Please fill in Question ${emptyQuestionIndex + 1}.`);
      return;
    }
    if (!agreedToTerms) {
      toast.error('Please agree to the education-only terms and privacy notice.');
      return;
    }

    setFlowStep('submitted');
    toast.success('Your questions have been submitted!');
    scrollToStepSection();
  };

  const handleStartOver = () => {
    setCaregiverFirstName('');
    setEmail('');
    setChildAgeRange('');
    setStateOfResidence('');
    setMedicalHistory('');
    setQuestions(Array.from({ length: selectedPackage.questionCount }, () => ''));
    setAgreedToTerms(false);
    setFlowStep('select');
    scrollToStepSection();
  };

  return (
    <main className="min-h-screen bg-[#FDFDFC] text-[#263238]">
      <AskAnOtHero />

      <section
        ref={stepSectionRef}
        className="scroll-mt-24 bg-[#F9FBF9] px-4 py-10 sm:px-8 sm:py-14"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-[#E8EBE8] pb-6 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#2F7D7E] font-nunito text-sm font-bold text-white shadow-xs">
                {flowStep === 'select' ? (
                  '1'
                ) : flowStep === 'submit' ? (
                  '2'
                ) : (
                  <Check className="size-4" strokeWidth={2.5} />
                )}
              </span>
              <div>
                <p className="font-manrope text-[11px] font-bold uppercase tracking-[0.08em] text-[#2F7D7E]">
                  {flowStep === 'select'
                    ? 'Step 1 of 2'
                    : flowStep === 'submit'
                      ? 'Step 2 of 2'
                      : 'Completed'}
                </p>
                <h2 className="font-nunito text-xl font-bold tracking-[-0.2px] text-[#263238] sm:text-2xl">
                  {flowStep === 'select'
                    ? '1. SELECT A QUESTION PACKAGE'
                    : flowStep === 'submit'
                      ? '2. SUBMIT YOUR QUESTIONS'
                      : 'QUESTIONS SUBMITTED'}
                </h2>
              </div>
            </div>

            {flowStep === 'submit' && (
              <button
                type="button"
                onClick={() => setFlowStep('select')}
                className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#DCE8E4] bg-white px-4 py-2 font-nunito text-xs font-semibold text-[#174A4D] transition-colors hover:border-[#2F7D7E] hover:bg-[#EDF6F2] sm:text-sm cursor-pointer"
              >
                <ArrowLeft aria-hidden="true" className="size-3.5" />
                <span>Change package</span>
              </button>
            )}
          </div>

          {flowStep === 'select' && (
            <QuestionPackageSelector
              packages={packages}
              selectedPackage={selectedPackage}
              onSelectPackage={setSelectedId}
              onBuyNow={handleBuyNow}
            />
          )}

          {flowStep === 'submit' && (
            <QuestionSubmissionForm
              purchasedPackage={purchasedPackage}
              caregiverFirstName={caregiverFirstName}
              email={email}
              childAgeRange={childAgeRange}
              stateOfResidence={stateOfResidence}
              medicalHistory={medicalHistory}
              questions={questions}
              agreedToTerms={agreedToTerms}
              onCaregiverFirstNameChange={setCaregiverFirstName}
              onEmailChange={setEmail}
              onChildAgeRangeChange={setChildAgeRange}
              onStateOfResidenceChange={setStateOfResidence}
              onMedicalHistoryChange={setMedicalHistory}
              onQuestionChange={handleQuestionChange}
              onAgreedToTermsChange={setAgreedToTerms}
              onBack={() => setFlowStep('select')}
              onSubmit={handleSubmitQuestions}
            />
          )}

          {flowStep === 'submitted' && (
            <QuestionSubmittedCard
              caregiverFirstName={caregiverFirstName}
              email={email}
              childAgeRange={childAgeRange}
              stateOfResidence={stateOfResidence}
              purchasedPackage={purchasedPackage}
              questions={questions}
              onStartOver={handleStartOver}
            />
          )}
        </div>
      </section>

      <AskAnOtHowItWorks />
    </main>
  );
}

export default AskAnOtPage;
