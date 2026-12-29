'use client';

import { useQuery } from '@tanstack/react-query';
import { AlertCircle, Check, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { type FormEvent, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  QUESTION_PACKAGES,
  type FlowStep,
  type QuestionPackage,
} from '@/components/ask-an-ot/ask-an-ot-data';
import { AskAnOtHero } from '@/components/ask-an-ot/ask-an-ot-hero';
import { AskAnOtHowItWorks } from '@/components/ask-an-ot/ask-an-ot-how-it-works';
import { QuestionPackageSelector } from '@/components/ask-an-ot/question-package-selector';
import { QuestionSubmissionForm } from '@/components/ask-an-ot/question-submission-form';
import { QuestionSubmittedCard } from '@/components/ask-an-ot/question-submitted-card';
import {
  type AskOtOrder,
  getAskOtSessionStatus,
  useAskOtPackages,
  useCreateAskOtCheckoutSession,
  useMyAskOtOrder,
  useMyAskOtOrderSubmissionStatus,
  useSubmitMyAskOtQuestions,
} from '@/features/ask-an-ot';
import { useSession } from '@/services/api/auth/auth.queries';
import { ApiError } from '@/services/api/client/api-error';

const getDefaultQuestionHighlights = (count: number) =>
  count === 1
    ? ['Focused guidance for one specific concern']
    : [`Ask up to ${count} child development questions`];

export function AskAnOtPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const stepSectionRef = useRef<HTMLElement>(null);

  const sessionId = searchParams.get('session_id')?.trim() || '';
  const resumeOrderId = searchParams.get('orderId')?.trim() || '';
  const paymentCancelled = searchParams.get('payment') === 'cancelled';

  const sessionQuery = useSession();
  const isAuthenticated = Boolean(sessionQuery.data?.user);

  const catalogQuery = useAskOtPackages();
  const createCheckoutMutation = useCreateAskOtCheckoutSession();
  const submitQuestionsMutation = useSubmitMyAskOtQuestions();

  const sessionStatusQuery = useQuery({
    queryKey: ['ask-an-ot', 'session-status', sessionId],
    queryFn: () => getAskOtSessionStatus(sessionId),
    enabled: Boolean(sessionId),
    retry: 1,
  });

  const resumeOrderQuery = useMyAskOtOrderSubmissionStatus(resumeOrderId, {
    enabled: Boolean(resumeOrderId) && !sessionId,
  });

  const verifiedCheckoutOrder =
    sessionStatusQuery.data?.purchaseKind === 'ASK_OT_PACKAGE'
      ? sessionStatusQuery.data.order
      : undefined;

  const activeOrder = verifiedCheckoutOrder ?? resumeOrderQuery.data;

  const alreadySubmittedOrderId =
    activeOrder &&
    activeOrder.status !== 'AWAITING_PAYMENT' &&
    activeOrder.status !== 'AWAITING_SUBMISSION'
      ? activeOrder.id
      : undefined;

  const submittedOrderDetailQuery = useMyAskOtOrder(alreadySubmittedOrderId, {
    enabled: Boolean(alreadySubmittedOrderId),
  });

  const packages = useMemo<QuestionPackage[]>(() => {
    if (catalogQuery.isSuccess) {
      return catalogQuery.data.packages.map((pkg) => ({
        id: pkg.code,
        code: pkg.code,
        title: pkg.title,
        subtitle: pkg.subtitle,
        questionCount: pkg.questionCount,
        price: Number(pkg.priceUsd),
        perQuestionText: pkg.perQuestionText,
        badge: pkg.badge ?? undefined,
        badgeTone: pkg.badgeTone ?? undefined,
        introOnlyOncePerCustomer: pkg.introOnlyOncePerCustomer,
        eligible: pkg.eligible,
        highlights: pkg.highlights,
      }));
    }
    return QUESTION_PACKAGES;
  }, [catalogQuery.data, catalogQuery.isSuccess]);

  const [selectedId, setSelectedId] = useState<string>(QUESTION_PACKAGES[0].code);
  const [submittedOrder, setSubmittedOrder] = useState<AskOtOrder | null>(null);

  const [caregiverFirstNameInput, setCaregiverFirstNameInput] = useState<string | null>(null);
  const [emailInput, setEmailInput] = useState<string | null>(null);
  const [childAgeRange, setChildAgeRange] = useState('');
  const [stateOfResidence, setStateOfResidence] = useState('');
  const [medicalHistory, setMedicalHistory] = useState('');
  const [questionsByOrder, setQuestionsByOrder] = useState<Record<string, string[]>>({});
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const selectedPackage = useMemo(() => {
    if (packages.length === 0) return undefined;
    const matched = packages.find((pkg) => pkg.id === selectedId);
    if (matched && matched.eligible !== false) return matched;
    return packages.find((pkg) => pkg.eligible !== false) ?? packages[0];
  }, [packages, selectedId]);

  const resolvedSubmittedOrder = submittedOrder ?? submittedOrderDetailQuery.data ?? null;

  const flowStep: FlowStep = useMemo(() => {
    if (resolvedSubmittedOrder) return 'submitted';
    if (activeOrder?.status === 'AWAITING_SUBMISSION') return 'submit';
    return 'select';
  }, [activeOrder?.status, resolvedSubmittedOrder]);

  const activePackage = useMemo<QuestionPackage>(() => {
    const orderSource = resolvedSubmittedOrder ?? activeOrder;
    if (orderSource) {
      const matched = packages.find((p) => p.code === orderSource.packageCode);
      if (matched) return matched;

      return {
        id: orderSource.packageCode,
        code: orderSource.packageCode,
        title: orderSource.packageTitle,
        subtitle: 'Question package',
        questionCount: orderSource.purchasedQuestionsCount,
        price: Number(orderSource.amountPaid),
        perQuestionText: '',
        highlights: getDefaultQuestionHighlights(orderSource.purchasedQuestionsCount),
        eligible: true,
      };
    }
    return selectedPackage ?? QUESTION_PACKAGES[0];
  }, [activeOrder, packages, resolvedSubmittedOrder, selectedPackage]);

  const defaultFirstName = '';
  const defaultEmail = sessionQuery.data?.user?.email ?? '';

  const caregiverFirstName = caregiverFirstNameInput ?? defaultFirstName;
  const email = emailInput ?? defaultEmail;

  const activeOrderKey = activeOrder?.id ?? 'default';
  const expectedQuestionCount =
    activeOrder?.purchasedQuestionsCount ?? selectedPackage?.questionCount ?? 1;
  const questions = useMemo(() => {
    const saved = questionsByOrder[activeOrderKey];
    if (saved && saved.length === expectedQuestionCount) {
      return saved;
    }
    return Array.from({ length: expectedQuestionCount }, () => '');
  }, [activeOrderKey, expectedQuestionCount, questionsByOrder]);

  const scrollToStepSection = () => {
    stepSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleBuyNow = async () => {
    if (!selectedPackage) {
      toast.error('Please select an available question package.');
      return;
    }
    if (!isAuthenticated) {
      toast.info('Please sign in or create an account to purchase an Ask an OT package.');
      router.push(`/login?redirect=${encodeURIComponent('/ask-an-ot')}`);
      return;
    }

    if (selectedPackage.eligible === false) {
      toast.error('The introductory offer has already been used on this account.');
      return;
    }

    try {
      const checkout = await createCheckoutMutation.mutateAsync(selectedPackage.code);
      if (!checkout.url) {
        toast.error('Unable to start checkout session.');
        return;
      }
      window.location.assign(checkout.url);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to start Ask an OT checkout. Please try again.';
      toast.error(message);
    }
  };

  const handleQuestionChange = (index: number, value: string) => {
    setQuestionsByOrder((prev) => {
      const base =
        prev[activeOrderKey]?.length === expectedQuestionCount
          ? [...prev[activeOrderKey]]
          : Array.from({ length: expectedQuestionCount }, () => '');
      base[index] = value;
      return { ...prev, [activeOrderKey]: base };
    });
  };

  const handleSubmitQuestions = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!activeOrder?.id) {
      toast.error('No paid Ask an OT order found for this session.');
      return;
    }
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

    try {
      const result = await submitQuestionsMutation.mutateAsync({
        orderId: activeOrder.id,
        caregiverFirstName: caregiverFirstName.trim(),
        contactEmail: email.trim(),
        childAgeRange,
        stateOfResidence,
        medicalHistory: medicalHistory.trim() || undefined,
        questions: questions.map((q) => q.trim()),
        agreedToTerms: true,
      });

      setSubmittedOrder(result);
      toast.success('Your questions have been submitted!');
      scrollToStepSection();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Unable to submit your questions right now. Please try again.';
      toast.error(message);
    }
  };

  const handleStartOver = () => {
    setSubmittedOrder(null);
    setCaregiverFirstNameInput(null);
    setEmailInput(null);
    setChildAgeRange('');
    setStateOfResidence('');
    setMedicalHistory('');
    setAgreedToTerms(false);
    router.replace('/ask-an-ot', { scroll: false });
    scrollToStepSection();
  };

  const isVerifyingOrder =
    (Boolean(sessionId) && (sessionStatusQuery.isLoading || submittedOrderDetailQuery.isLoading)) ||
    (Boolean(resumeOrderId) && resumeOrderQuery.isLoading);

  const verificationError = sessionId
    ? sessionStatusQuery.error
    : resumeOrderId
      ? resumeOrderQuery.error
      : null;

  const isAuthError = verificationError instanceof ApiError && verificationError.status === 401;

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#FDFDFC] text-[#263238]">
      <AskAnOtHero />

      <section
        ref={stepSectionRef}
        className={`scroll-mt-24 bg-[#F9FBF9] px-4 py-8 sm:px-6 sm:py-12 lg:px-8 lg:py-14 ${
          flowStep === 'select' ? 'pb-24 lg:pb-14' : ''
        }`}
      >
        <div className="mx-auto max-w-6xl">
          {paymentCancelled && !sessionId && !resumeOrderId && (
            <div className="mb-6 flex items-center gap-3 rounded-2xl border border-[#FAD9CA] bg-[#FFF3EE] px-4 py-3 font-manrope text-sm text-[#614840]">
              <AlertCircle className="size-4 shrink-0 text-[#EA7B33]" />
              <span>
                Checkout was cancelled—no charge was made. Select a question package whenever
                you&apos;re ready.
              </span>
            </div>
          )}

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
          </div>

          {isVerifyingOrder ? (
            <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-[#E8EBE8] bg-white px-6 py-14 text-center shadow-xs">
              <Loader2 className="size-8 animate-spin text-[#2F7D7E]" />
              <p className="mt-4 font-nunito text-lg font-bold text-[#263238]">
                Confirming your Ask an OT order...
              </p>
              <p className="mt-1 font-manrope text-sm text-[#607077]">
                Preparing your private question submission form.
              </p>
            </div>
          ) : verificationError ? (
            <div className="mx-auto max-w-xl rounded-3xl border border-[#F5C2C0] bg-white p-6 text-center shadow-xs sm:p-8">
              <AlertCircle className="mx-auto size-8 text-[#B24B4B]" />
              <h3 className="mt-3 font-nunito text-lg font-bold text-[#263238]">
                {isAuthError ? 'Sign in to continue' : 'Could not load your Ask an OT order'}
              </h3>
              <p className="mt-1.5 font-manrope text-sm text-[#607077]">
                {isAuthError
                  ? 'Please sign in with the account you used for checkout to submit your questions.'
                  : verificationError instanceof ApiError
                    ? verificationError.message
                    : 'Please return to question packages or view your dashboard orders.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                {isAuthError ? (
                  <Link
                    href={`/login?redirect=${encodeURIComponent(
                      sessionId
                        ? `/ask-an-ot?session_id=${sessionId}`
                        : `/ask-an-ot?orderId=${resumeOrderId}`
                    )}`}
                    className="inline-flex h-11 items-center rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D]"
                  >
                    Sign In to Continue
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={handleStartOver}
                    className="inline-flex h-11 items-center rounded-full bg-[#2F7D7E] px-6 font-nunito text-sm font-semibold text-white hover:bg-[#174A4D] cursor-pointer"
                  >
                    Return to Packages
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {flowStep === 'select' &&
                (catalogQuery.isLoading ? (
                  <div className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-[#E8EBE8] bg-white px-6 py-14 text-center shadow-xs">
                    <Loader2 className="size-8 animate-spin text-[#2F7D7E]" />
                    <p className="mt-4 font-nunito text-lg font-bold text-[#263238]">
                      Loading question packages...
                    </p>
                  </div>
                ) : selectedPackage ? (
                  <QuestionPackageSelector
                    packages={packages}
                    selectedPackage={selectedPackage}
                    isSubmitting={createCheckoutMutation.isPending}
                    onSelectPackage={setSelectedId}
                    onBuyNow={handleBuyNow}
                  />
                ) : (
                  <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-[#ACCBCB] bg-white px-6 py-14 text-center">
                    <h3 className="font-nunito text-lg font-bold text-[#263238]">
                      No question packages currently available
                    </h3>
                    <p className="mt-1.5 font-manrope text-sm text-[#607077]">
                      Please check back soon or reach out via our contact page for assistance.
                    </p>
                  </div>
                ))}

              {flowStep === 'submit' && (
                <QuestionSubmissionForm
                  purchasedPackage={activePackage}
                  orderNumber={activeOrder?.orderNumber}
                  caregiverFirstName={caregiverFirstName}
                  email={email}
                  childAgeRange={childAgeRange}
                  stateOfResidence={stateOfResidence}
                  medicalHistory={medicalHistory}
                  questions={questions}
                  agreedToTerms={agreedToTerms}
                  isSubmitting={submitQuestionsMutation.isPending}
                  onCaregiverFirstNameChange={setCaregiverFirstNameInput}
                  onEmailChange={setEmailInput}
                  onChildAgeRangeChange={setChildAgeRange}
                  onStateOfResidenceChange={setStateOfResidence}
                  onMedicalHistoryChange={setMedicalHistory}
                  onQuestionChange={handleQuestionChange}
                  onAgreedToTermsChange={setAgreedToTerms}
                  onSubmit={handleSubmitQuestions}
                />
              )}

              {flowStep === 'submitted' && resolvedSubmittedOrder && (
                <QuestionSubmittedCard
                  orderId={resolvedSubmittedOrder.id}
                  orderNumber={resolvedSubmittedOrder.orderNumber}
                  caregiverFirstName={
                    resolvedSubmittedOrder.caregiverFirstName || caregiverFirstName || 'Caregiver'
                  }
                  email={resolvedSubmittedOrder.contactEmail || email}
                  childAgeRange={resolvedSubmittedOrder.childAgeRange || childAgeRange}
                  stateOfResidence={resolvedSubmittedOrder.stateOfResidence || stateOfResidence}
                  purchasedPackage={activePackage}
                  questions={resolvedSubmittedOrder.questions.map((q) => q.questionText)}
                  onStartOver={handleStartOver}
                />
              )}
            </>
          )}
        </div>
      </section>

      <AskAnOtHowItWorks />
    </main>
  );
}

export default AskAnOtPage;
