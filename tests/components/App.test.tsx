import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/App";

describe("App — Buyer Portal Prototype", () => {
  beforeEach(() => {
    window.history.replaceState({}, "", "/");
    window.localStorage.clear();
  });

  it("renders canonical order №853933 with fixed summary row, payer details, 9/10 progress, 131 786 RUB, and PDF download", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: /Заявка №853933/i })).toBeInTheDocument();
    expect(screen.getAllByText(/ООО Учебный покупатель/i).length).toBeGreaterThan(0);
    expect(screen.getByText("0000000000")).toBeInTheDocument();
    expect(screen.getByText("000000000")).toBeInTheDocument();
    expect(screen.getByText("buyer@example.com")).toBeInTheDocument();

    const summaryRow = screen.getByTestId("fixed-summary-row");
    expect(within(summaryRow).getByText(/Итого \(9 из 10 поз\.\)/i)).toBeInTheDocument();
    expect(within(summaryRow).getByText(/131\s786\s₽/)).toBeInTheDocument();

    expect(screen.getAllByText(/Тройник DN160\/110 45°/i).length).toBeGreaterThan(0);
    expect(screen.queryByText(/^0\s₽$/)).not.toBeInTheDocument();

    const downloadLink = screen.getByRole("link", { name: /Скачать счёт PDF/i });
    expect(downloadLink).toHaveAttribute("download", "СнабПортал. Счёт DEMO-853933. Заявка 853933.pdf");
    expect(downloadLink.getAttribute("href")).toContain("materials/invoice-demo.pdf");
  });

  it("toggles dark and light themes and persists to localStorage", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    await user.click(screen.getByRole("button", { name: /Включить светлую тему/i }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    expect(window.localStorage.getItem("buyer-portal-theme")).toBe("light");

    await user.click(screen.getByRole("button", { name: /Включить тёмную тему/i }));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });

  it("switches across demo scenarios and updates UI state and URL", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("tab", { name: /1\. Принята/i }));
    expect(screen.getByText("0 из 10")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Скачать счёт PDF/i })).not.toBeInTheDocument();
    expect(window.location.search).toContain("scenario=received");

    await user.click(screen.getByRole("tab", { name: /4\. Готово/i }));
    expect(screen.getByText("10 из 10")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Скачать счёт к оплате/i })).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: /5\. Отгрузка/i }));
    expect(screen.getAllByText("Оплачено").length).toBeGreaterThan(0);

    await user.click(screen.getByRole("tab", { name: /3\. 9\/10/i }));
    expect(window.location.search).toBe("");
  });

  it("supports column sorting, filtering, searching, tooltip, and CSV export", async () => {
    const user = userEvent.setup();
    const createObjectURL = vi.fn().mockReturnValue("blob:mock-csv");
    const revokeObjectURL = vi.fn();
    Object.defineProperty(URL, "createObjectURL", { value: createObjectURL, configurable: true });
    Object.defineProperty(URL, "revokeObjectURL", { value: revokeObjectURL, configurable: true });

    render(<App />);

    await user.click(screen.getByRole("button", { name: "Сумма" }));
    const sumHeader = screen.getByRole("columnheader", { name: "Сумма" });
    expect(sumHeader).toHaveAttribute("aria-sort", "descending");

    const tooltipBtn = screen.getByRole("button", { name: /Почему итог может измениться/i });
    await user.click(tooltipBtn);
    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Экспорт CSV/i }));
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith("blob:mock-csv");

    await user.click(screen.getByRole("button", { name: /Ожидают подбора/i }));
    const searchInput = screen.getByLabelText(/Поиск по товарным позициям/i);
    await user.type(searchInput, "несуществующий товар");
    expect(screen.getByText(/Позиции не найдены/i)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Очистить поиск/i }));
    await user.click(screen.getByRole("button", { name: /Все позиции/i }));
    expect(screen.getByTestId("fixed-summary-row")).toBeInTheDocument();
  });

  it("submits payment report, updates payment status to awaiting_confirmation, and logs event in history", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: /Сообщить об оплате/i }));
    const dialog = screen.getByRole("dialog");

    // Validation when empty
    await user.click(within(dialog).getByRole("button", { name: /Отправить уведомление/i }));
    expect(within(dialog).getByText(/Укажите номер платёжного поручения/i)).toBeInTheDocument();

    // Fill and submit
    await user.type(within(dialog).getByPlaceholderText(/Например, 412/i), "412");
    await user.click(within(dialog).getByRole("button", { name: /Отправить уведомление/i }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Проверяем оплату")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent(/Уведомление об оплате отправлено/i);

    // Verify new event in history tab and switch to statuses tab
    await user.click(screen.getByRole("button", { name: /История и статусы/i }));
    const historyDialog = screen.getByRole("dialog");
    expect(within(historyDialog).getByText(/п\/п №412/i)).toBeInTheDocument();

    await user.click(within(historyDialog).getByRole("tab", { name: /Как устроены статусы/i }));
    expect(within(historyDialog).getByText(/1\. Этапы обработки заявки/i)).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("submits manager inquiry on pending item #10 and supports copy, share, and print", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => undefined);

    render(<App />);

    // Open inquiry modal on pending item #10
    const inquireButtons = screen.getAllByRole("button", { name: /Уточнить/i });
    await user.click(inquireButtons[0]!);

    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText(/Уточнение по позиции №10/i)).toBeInTheDocument();

    // Pick quick template & submit
    await user.click(
      within(dialog).getByRole("button", { name: /Допустим качественный аналог другого производителя/i }),
    );
    await user.click(within(dialog).getByRole("button", { name: /Отправить менеджеру/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/Комментарий передан менеджеру/i);

    // Copy SKU, invoice number, requisites, share link, and print
    const skuBtns = screen.getAllByRole("button", { name: /Артикул поставщика DEMO-001/i });
    await user.click(skuBtns[0]!);
    expect(writeText).toHaveBeenCalledWith("DEMO-001");

    await user.click(screen.getByRole("button", { name: /Номер счёта DEMO-853933/i }));
    expect(writeText).toHaveBeenCalledWith("DEMO-853933");

    await user.click(screen.getByRole("button", { name: /Скопировать ИНН/i }));
    expect(writeText).toHaveBeenCalledWith("0000000000");

    await user.click(screen.getByRole("button", { name: /Скопировать ссылку на заявку/i }));
    expect(screen.getByRole("status")).toHaveTextContent(/Ссылка на заявку скопирована/i);

    await user.click(screen.getByRole("button", { name: /Печать заявки/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);
  });
});
