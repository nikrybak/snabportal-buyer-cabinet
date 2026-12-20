import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  HeaderBar,
  ItemsSection,
  ManagerQuestionModal,
  OrderContextRow,
  PaymentReportModal,
  StatStrip,
  StatusLegendModal,
  ToastNotice,
  type LegendModalTab,
} from "@/components";
import { buildInitialEventsForOrder, buildOrderForScenario } from "@/data";
import {
  calculateOrderSummary,
  type DemoScenarioId,
  type ManagerInquiryInput,
  type OrderEvent,
  type PaymentReportInput,
  type PaymentStatus,
} from "@/domain";
import { useScenarioState, useTheme } from "@/hooks";

function formatNowTime(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `Сегодня, ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

export function App() {
  const [scenarioId, setScenarioId] = useScenarioState();
  const [theme, toggleTheme] = useTheme();
  const [legendModalState, setLegendModalState] = useState<{ open: boolean; tab: LegendModalTab }>({
    open: false,
    tab: "history",
  });
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [inquiryTarget, setInquiryTarget] = useState<{
    itemId: number | null;
    itemLabel: string | null;
  } | null>(null);
  const [paymentOverride, setPaymentOverride] = useState<PaymentStatus | null>(null);
  const [customEvents, setCustomEvents] = useState<readonly OrderEvent[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  const handleSelectScenario = useCallback(
    (next: DemoScenarioId) => {
      setScenarioId(next);
      setPaymentOverride(null);
    },
    [setScenarioId],
  );

  const baseOrder = useMemo(() => buildOrderForScenario(scenarioId), [scenarioId]);

  const order = useMemo(
    () =>
      paymentOverride && baseOrder.paymentStatus === "unpaid"
        ? { ...baseOrder, paymentStatus: paymentOverride }
        : baseOrder,
    [baseOrder, paymentOverride],
  );

  const summary = useMemo(() => calculateOrderSummary(order.items), [order.items]);

  useEffect(() => {
    document.title = `Кабинет покупателя - Заявка №${order.number}`;
  }, [order.number]);

  const events = useMemo(() => {
    const initial = buildInitialEventsForOrder(order, summary);
    return [...customEvents, ...initial];
  }, [customEvents, order, summary]);

  const handlePaymentReportSubmit = useCallback(
    (input: PaymentReportInput) => {
      setPaymentOverride("awaiting_confirmation");
      const details = [
        `Платёжное поручение №${input.paymentOrderNumber} от ${input.paymentDate}`,
        input.attachmentName ? `Файл: ${input.attachmentName}` : null,
        input.comment ? `Комментарий: ${input.comment}` : null,
      ]
        .filter(Boolean)
        .join(" · ");

      const newEvent: OrderEvent = {
        id: `evt-payment-${Date.now()}`,
        timestampLabel: formatNowTime(),
        title: `Отправлено уведомление об оплате (п/п №${input.paymentOrderNumber})`,
        description: details,
        actor: "buyer",
        tone: "blue",
      };

      setCustomEvents((prev) => [newEvent, ...prev]);
      setIsPaymentModalOpen(false);
      showToast("Уведомление об оплате отправлено - статус обновлён");
    },
    [showToast],
  );

  const handleInquirySubmit = useCallback(
    (input: ManagerInquiryInput) => {
      const title =
        input.itemId !== null ? `Уточнение по позиции №${input.itemId}` : "Комментарий менеджеру по заявке";
      const description = input.itemLabel ? `${input.itemLabel}: "${input.message}"` : input.message;

      const newEvent: OrderEvent = {
        id: `evt-inquiry-${Date.now()}`,
        timestampLabel: formatNowTime(),
        title,
        description,
        actor: "buyer",
        tone: "indigo",
      };

      setCustomEvents((prev) => [newEvent, ...prev]);
      setInquiryTarget(null);
      showToast("Комментарий передан менеджеру и сохранён в истории");
    },
    [showToast],
  );

  const handleShareLink = useCallback(() => {
    const url = window.location.href;
    if (typeof navigator !== "undefined" && "clipboard" in navigator) {
      void navigator.clipboard.writeText(url).then(
        () => {
          showToast("Ссылка на заявку скопирована");
        },
        () => {
          showToast("Не удалось скопировать ссылку");
        },
      );
    }
  }, [showToast]);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg)] text-[var(--text)] lg:h-screen lg:overflow-hidden">
      <HeaderBar
        order={order}
        summary={summary}
        activeScenario={scenarioId}
        onSelectScenario={handleSelectScenario}
        theme={theme}
        onToggleTheme={toggleTheme}
        eventsCount={events.length}
        onOpenHistoryModal={() => {
          setLegendModalState({ open: true, tab: "history" });
        }}
        onOpenPaymentModal={() => {
          setIsPaymentModalOpen(true);
        }}
        onShareLink={handleShareLink}
        onPrint={handlePrint}
      />

      <main className="mx-auto flex w-full max-w-[1380px] flex-1 flex-col gap-3 px-4 py-3 sm:px-5 lg:min-h-0">
        <StatStrip order={order} summary={summary} />

        <OrderContextRow order={order} />

        <ItemsSection
          orderNumber={order.number}
          items={order.items}
          summary={summary}
          onInquireItem={(itemId, itemLabel) => {
            setInquiryTarget({ itemId, itemLabel });
          }}
        />
      </main>

      <StatusLegendModal
        isOpen={legendModalState.open}
        initialTab={legendModalState.tab}
        events={events}
        onClose={() => {
          setLegendModalState((prev) => ({ ...prev, open: false }));
        }}
      />

      <PaymentReportModal
        isOpen={isPaymentModalOpen}
        invoiceNumber={order.invoice?.number ?? `DEMO-${order.number}`}
        amountKopecks={summary.matchedTotalKopecks}
        onClose={() => {
          setIsPaymentModalOpen(false);
        }}
        onSubmit={handlePaymentReportSubmit}
      />

      <ManagerQuestionModal
        isOpen={inquiryTarget !== null}
        itemId={inquiryTarget?.itemId ?? null}
        itemLabel={inquiryTarget?.itemLabel ?? null}
        onClose={() => {
          setInquiryTarget(null);
        }}
        onSubmit={handleInquirySubmit}
      />

      <ToastNotice message={toastMessage} />
    </div>
  );
}
