/// <reference types="node" />
import { readFileSync } from "node:fs";
import { cleanup,fireEvent,render,screen } from "@testing-library/react";
import { afterEach,expect,test,vi } from "vitest";
import ForestWatch from "./ForestWatch";

afterEach(()=>{cleanup();vi.unstubAllGlobals()});

test("reads packaged windows and recomputes loss, alerts and exports",async()=>{
  vi.stubGlobal("fetch",vi.fn(async(path:string)=>new Response(new Uint8Array(readFileSync("public"+path)))));
  render(<ForestWatch/>);
  await screen.findByText("29.22%");
  expect(screen.getByText("4,593.1 ha")).toBeInTheDocument();
  fireEvent.change(screen.getByLabelText(/Review at/),{target:{value:"30"}});
  expect(screen.getByRole("status")).toHaveTextContent("Below the 30%");
  fireEvent.change(screen.getByLabelText(/Through/),{target:{value:"2001"}});
  expect(screen.getByText("Export CSV")).toHaveAttribute("download","meghalaya-2001-2001.csv");
  fireEvent.change(screen.getByLabelText(/Study area/),{target:{value:"rondonia"}});
  await screen.findByText("43.65%");
  fireEvent.change(screen.getByLabelText(/Study area/),{target:{value:"singrauli"}});
  await screen.findByText("18.50%");
});


