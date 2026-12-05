import {
  Button,
  Glass,
  Input,
  ScrollArea,
  SearchField,
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  Toolbar,
} from "liquent";
import { useState, type CSSProperties } from "react";

// An arrow that points along the text is mirrored right to left.
const Icon = ({ d, mirror = false }: { d: string; mirror?: boolean }) => (
  <svg data-lq-mirror={mirror || undefined} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

const people = [
  { name: "Ada Lovelace", says: "The engine is running at last.", at: "9:41" },
  { name: "Grace Hopper", says: "Found the bug. It was a moth.", at: "Yesterday" },
  { name: "Alan Turing", says: "Can you prove you're not a machine?", at: "Tuesday" },
  { name: "Katherine Johnson", says: "The numbers check out.", at: "Monday" },
  { name: "Margaret Hamilton", says: "Priority displays held. We landed.", at: "Sunday" },
  { name: "Edsger Dijkstra", says: "Shortest path, as promised.", at: "Saturday" },
  { name: "Barbara Liskov", says: "It substitutes cleanly.", at: "Friday" },
  { name: "Donald Knuth", says: "Only proved it correct, not tried it.", at: "21 Nov" },
  { name: "Hedy Lamarr", says: "Hopping frequencies again.", at: "20 Nov" },
  { name: "Claude Shannon", says: "One bit at a time.", at: "18 Nov" },
];

// A contact with no photo is drawn as Messages draws one: their initials on
// grey. They're kept apart, so Persian letters don't join into a word.
const initials = (name: string) =>
  name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0])
    .join("\u200c");

const Monogram = ({ name, size }: { name: string; size: number }) => (
  <span className="demo-monogram" style={{ width: size, height: size, fontSize: size * 0.4 }} aria-hidden="true">
    {initials(name)}
  </span>
);

// The conversation, a day at a time. Messages in a row from the same person
// are drawn as one group, and the last of each has the bubble's tail.
const thread: ({ day: string; time: string } | { text: string; me?: boolean })[] = [
  { day: "Yesterday", time: "18:12" },
  { text: "Did the cards arrive?" },
  { text: "All four boxes. Two got wet on the way, so I'm copying those out again tonight.", me: true },
  { text: "Leave the copying to me." },
  { text: "You should check the gearing on the mill before anything runs through it." },
  { text: "Already done. The third column was sticking.", me: true },
  { text: "A drop of oil and it carries cleanly now.", me: true },
  { text: "Then tomorrow we find out whether any of this works." },
  { text: "It will work.", me: true },
  { day: "Today", time: "9:38" },
  { text: "Are you still at the workshop?" },
  { text: "Yes. We fed it the first set of cards an hour ago.", me: true },
  { text: "It hasn't stopped since.", me: true },
];

const lines: CSSProperties = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

const plus = <Icon d="M9 3.500v11M3.500 9h11" />;
const voice = <Icon d="M3 7.500v3M6 5v8M9 3v12M12 5.500v7M15 7.500v3" />;

export default function Example() {
  const [open, setOpen] = useState<string | null>("Ada Lovelace");
  return (
    <SidebarProvider
      className="demo-messages"
      shortcut={false}
      breakpoint={480}
      style={{ "--lq-sidebar-width": "270px", "--lq-sidebar-selection": "var(--lq-fill)", "--lq-sidebar-selection-foreground": "#fff" } as CSSProperties}
    >
      <Sidebar aria-label="Conversations" value={open} onValueChange={setOpen}>
        <SidebarHeader>
          <SidebarTrigger />
          <SearchField aria-label="Search" placeholder="Search" />
        </SidebarHeader>
        {/* The header is 102px deep. */}
        <ScrollArea bar={102}>
          <SidebarContent>
            <SidebarMenu>
              {people.map((person) => (
                <SidebarMenuItem key={person.name}>
                  <SidebarMenuButton size="lg" value={person.name}>
                    <Monogram name={person.name} size={36} />
                    <span style={{ display: "grid", gap: 1, minWidth: 0, flex: 1 }}>
                      <span style={{ display: "flex", gap: 8, justifyContent: "space-between" }}>
                        <span style={{ ...lines, fontWeight: 600 }}>{person.name}</span>
                        <span style={{ flex: "none", opacity: 0.6, fontWeight: 400 }}>{person.at}</span>
                      </span>
                      <span style={{ ...lines, opacity: 0.6, fontWeight: 400 }}>{person.says}</span>
                    </span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarContent>
        </ScrollArea>
      </Sidebar>
      <SidebarInset className="demo-window">
        <div className="demo">
          <Toolbar
            aria-label="Conversation"
            className="demo-bar"
            items={["spacer", [{ label: "FaceTime", icon: <Icon d="M2.500 5.500a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1zM11.500 8l4-2.500v7l-4-2.500" /> }]]}
          />
          {/* Who it's with, over the top of the conversation, as on iPhone. */}
          <header className="demo-contact">
            <Monogram name={open ?? ""} size={44} />
            <Glass className="demo-name">
              {open}
              <Icon d="m7 5 4 4-4 4" mirror />
            </Glass>
          </header>
          <ScrollArea bar={92} foot={64}>
            <div className="demo-scroll demo-thread">
              {thread.map((item, index) => {
                if ("day" in item)
                  return (
                    <time key={index} dir="auto">
                      <b>{item.day}</b> {item.time}
                    </time>
                  );
                const next = thread[index + 1];
                const last = !next || "day" in next || Boolean(next.me) !== Boolean(item.me);
                return (
                  <p key={index} dir="auto" data-from={item.me ? "me" : undefined} data-last={last || undefined}>
                    {item.text}
                  </p>
                );
              })}
              <p>{people.find((person) => person.name === open)?.says}</p>
              <p data-from="me" data-last>
                I'll be there in ten minutes.
              </p>
              <small className="demo-receipt">Delivered</small>
            </div>
          </ScrollArea>
          <footer className="demo-compose">
            <Button icon={plus} aria-label="Attach" />
            <Input aria-label="Message" placeholder="iMessage" trailing={voice} />
          </footer>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
