# Shareable answer

An answer is a link. The URL carries the property, the unit, the value and, when it is not the SI
default, the metric unit. There is no storage, cookie or session behind it.

The path reads like a sentence: `/<property>/<unit>/<value>` or
`/<property>/<unit>/<value>/<metric>`. So a mile is `/length/mi/1`, and the same mile in kilometres
is `/length/mi/1/km`. The unit ids are short so the address stays typable. A fifth segment is not a
route, and a metric unit from another property is refused.

The server renders the same route the form and the live script point at, so the link works with
JavaScript off. A terminal that asks for the same address gets the number alone, as plain text
([plain answer](plain-answer.md)). The metric units under an answer are links to the same answer in
each unit. The live script keeps the address bar in step as you type. The Copy
link button copies the full address; without JavaScript the link is still on the page.

Nothing is remembered between visits. An answer is a link, not an account.
