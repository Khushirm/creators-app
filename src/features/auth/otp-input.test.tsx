import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";

import { OtpInput } from "./otp-input";

function Harness() {
  const [value, setValue] = useState("");
  return (
    <>
      <OtpInput value={value} onChange={setValue} />
      <output data-testid="value">{value}</output>
    </>
  );
}

const boxes = () => screen.getAllByRole("textbox");

describe("OtpInput", () => {
  it("advances focus as digits are typed", async () => {
    render(<Harness />);
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard("482");
    expect(screen.getByTestId("value")).toHaveTextContent("482");
    expect(boxes()[3]).toHaveFocus();
  });

  it("fills every box from a pasted code", () => {
    render(<Harness />);
    fireEvent.paste(boxes()[0], { clipboardData: { getData: () => " 482-916 " } });
    expect(screen.getByTestId("value")).toHaveTextContent("482916");
  });

  it("clears the previous box on backspace from an empty box", async () => {
    render(<Harness />);
    await userEvent.click(boxes()[0]);
    await userEvent.keyboard("48{Backspace}");
    expect(screen.getByTestId("value")).toHaveTextContent(/^4$/);
  });
});
