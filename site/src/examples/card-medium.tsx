import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from "liquent";

export default function Example() {
  return (
    <Card size="medium" interactive role="group" aria-label="Next event">
      <CardHeader>
        <CardTitle>Design review</CardTitle>
        <CardDescription>Wednesday, 10:00 to 11:00</CardDescription>
      </CardHeader>
      <p style={{ margin: 0, fontSize: 15 }}>The new tab bar, the segmented control on panels, and what's next.</p>
      <CardFooter>Studio 3</CardFooter>
    </Card>
  );
}
