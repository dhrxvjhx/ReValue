# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Students** on a college campus. On a phone, between classes: book a waste pickup, see when it is coming, and spend what they earned.
- **Pickup agents.** On a phone, outdoors, often one-handed: find the next address, weigh the waste, attach a photo, close the job.
- **Campus admins.** On a laptop or phone: assign waiting pickups to agents and see how the programme is doing.

## Product Purpose

ReValue turns recyclable waste into rewards. A student books a pickup, an agent collects and weighs it, and the student earns RePoints to redeem. Success is more pickups completed and more students who come back.

## Positioning

Rewards come from weight that an agent has verified at the door, not from what a user claims.

## Operating Context

Every pickup moves through the same three states: requested (`pending`), `assigned`, `completed`. All three roles work on that one record.

## Capabilities and Constraints

- Waste types: plastic, paper, metal, cardboard.
- 10 RePoints per verified kg. Agents earn ₹0.5 per point.
- **RePoints** is the balance a student spends. **XP** is lifetime points and only drives levels. 1 tree per 100 XP.
- Referral: +50 for the referrer, +20 for the new student.
- Three rewards, fixed in code and in `firestore.rules`.
- Firebase Auth and Firestore, no server. Proof photos go to Cloudinary. Installable web app.
- Undecided: glass, e-waste and other materials; Google sign-in; push notifications; a managed rewards catalogue.

## Brand Commitments

The name is ReValue. "The Living Archive" is never shown to users. The visual system is in DESIGN.md. Stitch screens are a visual reference only.

## Evidence on Hand

Only what is in Firestore. There are no user counts, testimonials, CO2 figures, rankings ("top 5%"), distances or route data, so none may be shown.

## Product Principles

1. Show real data or nothing.
2. The next action is the most visible thing on the screen.
3. Say what happened, and what to do when it failed.
4. One record, one vocabulary, across all three roles.

## Accessibility & Inclusion

Text contrast of at least 4.5:1 in light and dark, tap targets of at least 44px, full keyboard use, visible focus, and respect for reduced motion.
