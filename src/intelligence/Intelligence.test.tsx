import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Intelligence from "./Intelligence";
import Report from "./Report";
import Review from "./Review";

afterEach(()=>{cleanup();vi.unstubAllGlobals()});

test("sample map is clearly separated from live reports",async()=>{
  vi.stubGlobal("fetch",vi.fn(async()=>new Response("[]")));
  render(<Intelligence/>);
  await screen.findByText(/No areas meet/);
  fireEvent.click(screen.getByText("Explore sample data"));
  expect(screen.getByText(/fictional reports/)).toBeInTheDocument();
  fireEvent.click(screen.getByText("High"));
  fireEvent.click(screen.getByText("Return to live data"));
  expect(screen.queryByText("High")).toBeNull();
  fireEvent.click(screen.getByText("Report"));
  expect(screen.getByText("Report an incident")).toBeInTheDocument();
});

test("submits coordinates and notes without requiring computer vision",async()=>{
  const send=vi.fn(async(_url:string,_options:RequestInit)=>new Response("{}",{status:202}));
  vi.stubGlobal("fetch",send);
  render(<Report/>);
  for(const [label,value] of [["Latitude","11"],["Longitude","74"],["Observed at","2026-01-01T10:00"],["What did","Animal crossing"]]){
    fireEvent.change(screen.getByLabelText(new RegExp(label)),{target:{value}});
  }
  fireEvent.click(screen.getByText("Submit for review"));
  await screen.findByText(/Received for private review/);
  expect(JSON.parse(String(send.mock.calls[0][1].body))).toMatchObject({lat:11,lng:74,notes:"Animal crossing"});
});

test("denied reviewers cannot see the queue",async()=>{
  vi.stubGlobal("fetch",vi.fn(async()=>new Response("",{status:401})));
  render(<Review/>);
  fireEvent.change(screen.getByLabelText("Username"),{target:{value:"staff"}});
  fireEvent.change(screen.getByLabelText("Password"),{target:{value:"invalid"}});
  fireEvent.click(screen.getByText("Open queue"));
  await screen.findByText(/Invalid credentials/);
  expect(screen.queryByText("Private queue")).toBeNull();
});
