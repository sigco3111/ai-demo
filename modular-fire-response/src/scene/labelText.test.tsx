import { describe, it, expect } from "vitest";
import { Fragment } from "react";
import { labelText } from "./labelText";
describe("projected label content", () => {
  it("preserves mixed text and numeric children without markup", () => {
    expect(labelText(["로봇견 진입 · ", 2, "/", 3])).toBe("로봇견 진입 · 2/3");
  });
  it("flattens fragments and ignores non-rendered values", () => {
    expect(
      labelText(
        <Fragment>
          공중 물대포 {false}
          {null}
          <span>· 선행 컨셉트</span>
        </Fragment>,
      ),
    ).toBe("공중 물대포 · 선행 컨셉트");
  });
});
