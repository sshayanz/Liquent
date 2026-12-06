import { Button, ListItem, List, NavigationBar } from "liquent";

const compose = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </svg>
);

const mail = ["Sara", "Reza", "Mina", "Ali", "Neda", "Kian", "Leila", "Omid"];

export default function Example() {
  return (
    <div style={{ width: "min(360px, 100%)", height: 420, overflowY: "auto", borderRadius: 24 }}>
      <NavigationBar title="Inbox" subtitle="Updated just now" leading={<Button>Mailboxes</Button>} trailing={<Button aria-label="Compose" icon={compose} />} />
      <div style={{ padding: "0 12px 16px" }}>
        <List aria-label="Messages">
          {mail.map((name) => (
            <ListItem key={name} label={name} description="About tomorrow's review" detail="09:41" onClick={() => {}} />
          ))}
        </List>
      </div>
    </div>
  );
}
