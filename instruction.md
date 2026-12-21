BUILD A COMPLETE WORKING WEB APPLICATION: CIRCULARTECH
1. Project Overview

Build a modern, fully functional, responsive web application for a business called CircularTech (working name).

CircularTech is a circular-economy marketplace that acquires unused electronic equipment, semiconductor components, laboratory equipment and reusable e-waste from companies and industries.

The platform takes ownership of acquired equipment, inspects and tests it, certifies its condition, and makes it available for resale or rental to:

Colleges and universities
Students
Individual researchers
Research laboratories
Startups
Engineering institutions
Individual buyers

The initial geographical operating area is Gujarat, India.

IMPORTANT: This is NOT a conventional OLX marketplace.

Companies do not directly sell to customers. Companies sell equipment TO CircularTech. CircularTech owns the equipment and manages its inspection, pricing, storage, resale and rental.

Build a complete working demo with realistic sample data, functional navigation, interactive forms, dashboards and simulated transactions.

Do not build only a landing page or static UI.

2. Application Architecture

Create two interconnected experiences:

A. Public customer-facing marketplace. B. Private administrative dashboard.

Both should use the same underlying product, inventory, customer, acquisition, order and rental data.

Create three primary user roles:

Admin
Customer (student, researcher, college or individual)
Company/Supplier

Use role-based navigation and permissions.

3. Customer Marketplace

Create a polished, professional marketplace homepage.

Homepage sections
Hero section with headline: "Research More. Spend Less. Waste Less."
Supporting headline: "Access affordable semiconductor components, laboratory equipment and reusable electronics for your next breakthrough."
Prominent search bar: "Search chips, lab equipment, components and more..."
Two primary CTAs: "Explore Equipment" "Rent Equipment"
Featured equipment
Recently added equipment
Best rental deals
Semiconductor components
Laboratory and research equipment
Reusable electronics and e-waste
How it works
Benefits for students and colleges
Company equipment acquisition CTA
Testimonials
Footer with contact and policies
Equipment categories

Create these main categories:

Semiconductor Components
Integrated circuits
Microcontrollers
Processors
FPGA boards
Development boards
Sensors
Electronic modules
PCB components
Laboratory and Scientific Equipment
Oscilloscopes
Multimeters
Signal generators
Power supplies
Microscopes
Testing instruments
Measurement equipment
Research apparatus
Reusable E-waste and Electronics
Used PCBs
Reusable electronic boards
Industrial electronic modules
Electronic components recovered from equipment
Reusable connectors
Non-functional equipment sold for parts or approved recycling

For e-waste listings, clearly distinguish reusable, repairable and recycling-only inventory. Do not present non-functional equipment as certified working equipment.

Marketplace functionality

Implement:

Search by product name, model and manufacturer.
Category filters.
Price filters.
Buy/rent filters.
Condition filters.
Brand/manufacturer filters.
Availability filters.
Sorting by price, newest and relevance.
Product cards with image, name, condition, price and rental rate.
Product detail pages.
Wishlist.
Add to cart.
Buy now.
Rent now.
Product detail page

Every equipment detail page should show:

Product images.
Product name.
Manufacturer.
Model number.
Category.
Technical specifications.
Equipment description.
Condition grade.
Inspection status.
Inspection report.
Certification details.
Purchase price.
Rental prices.
Security deposit.
Availability status.
Warranty information, if applicable.
Included accessories.
Shipping or pickup information.

Provide two prominent actions:

BUY THIS EQUIPMENT RENT THIS EQUIPMENT

Clearly distinguish purchase price, rental charges and refundable security deposit.

4. Rental Management System

Create a fully interactive rental booking flow.

Rental periods:

Daily
Weekly
Monthly
Custom duration

Rental process:

Customer opens equipment details.
Selects rental start date.
Selects rental end date or duration.
System checks availability.
System calculates rental charges.
Customer reviews refundable security deposit.
Customer submits rental request.
Admin approves or rejects the request.
Rental status becomes confirmed after approval and simulated payment.
Equipment is dispatched or marked ready for pickup.
Customer receives the equipment.
Return date is tracked.
Admin records equipment return and condition.
Security deposit refund is recorded after inspection.

Implement:

Rental calendar.
Availability management.
Booking history.
Rental status tracking.
Extension requests.
Return management.
Late return indicators.
Damage reporting.
Deposit refund tracking.

Prevent overlapping confirmed rentals of the same inventory unit.

Use realistic simulated pricing and clearly identify it as demo data.

5. Company Equipment Acquisition Portal

Create a dedicated page titled:

"Sell Your Unused Equipment to Us"

Supporting text:

"Turn unused industrial and electronic equipment into value. We acquire surplus equipment from companies, inspect it and give it a second life in research and education."

Supplier submission form

Fields:

Company name
Contact person
Business email
Phone number
Company address
City
State
Equipment category
Equipment name
Manufacturer
Model number
Quantity
Year of purchase
Current condition
Original purchase price (optional)
Expected selling price
Equipment description
Technical specifications
Upload multiple photographs
Upload supporting documents
Pickup location

Submit button: "Submit Equipment for Evaluation"

Acquisition workflow

After submission, create a unique acquisition ID.

Statuses:

Submitted
Under Initial Review
Inspection Scheduled
Physical Inspection Completed
Testing Completed
Purchase Offer Sent
Offer Accepted
Acquisition Completed
Rejected

The supplier should be able to track the submission status.

Admin should be able to:

View submissions.
Review company details.
View uploaded images and documents.
Schedule inspection.
Enter inspection results.
Enter estimated resale value.
Make purchase offers.
Record supplier acceptance.
Mark equipment as acquired.
Record acquisition price.
Record pickup and warehouse receipt.

Important: The platform must acquire ownership before equipment becomes available in the customer marketplace.

6. Equipment Inspection and Certification

Create a dedicated inspection module.

Every acquired equipment item must pass inspection before being listed as certified working equipment.

Inspection fields:

Visual inspection.
Physical condition.
Power-on test.
Functional testing.
Component testing.
Technical specification verification.
Accessories verification.
Missing parts.
Defects identified.
Repair requirements.
Inspector name.
Inspection date.
Inspection notes.
Uploaded inspection photographs.
Inspection report.

Condition grading:

A Grade: Excellent B Grade: Good C Grade: Fair D Grade: For Parts / Repair / Recycling Only

Certification statuses:

Pending Inspection
Inspection in Progress
Tested and Certified
Repair Required
Rejected
Recycling Only

Generate an inspection report for each inspected item.

Do not automatically certify equipment simply because an admin approves its acquisition.

7. Admin Dashboard

Create a professional dashboard with a sidebar.

Sidebar navigation:

Overview
Acquisitions
Inspection & Certification
Inventory
Product Listings
Orders
Rentals
Returns
Customers
Suppliers
Payments
Reports & Analytics
Settings
Dashboard overview

Show KPI cards:

Total equipment acquired
Total inventory value
Total active listings
Equipment available for rent
Active rentals
Pending acquisitions
Pending inspections
Monthly sales revenue
Monthly rental revenue
Estimated gross profit

Include charts:

Monthly sales vs rental revenue
Equipment category distribution
Acquisition trends
Inventory status distribution
Rental utilization rate
Inventory management

Admin can:

Add equipment.
Edit equipment.
Delete draft listings.
Upload multiple images.
Set category.
Enter manufacturer and model.
Enter technical specifications.
Set acquisition cost.
Set inspection grade.
Set selling price.
Set daily rental rate.
Set weekly rental rate.
Set monthly rental rate.
Set custom rental rate.
Set refundable security deposit.
Manage quantity and unique inventory units.
Mark equipment available, reserved, rented, sold or under maintenance.

Include inventory filters and search.

Pricing and profitability

For each item calculate:

Acquisition Cost

Inspection Cost
Repair Cost
Transportation Cost = Total Landed Cost

Selling Price - Total Landed Cost = Estimated Gross Profit

Rental Revenue - Applicable Rental Expenses = Rental Contribution

Display profit margins and allow admins to modify pricing.

8. Orders and Payments

Create a simulated checkout system.

Purchase workflow:

Add product to cart.
Enter customer details.
Select delivery or pickup.
Review price.
Calculate applicable demo tax.
Confirm order.
Simulate payment.
Generate order ID.
Show order confirmation.

Rental workflow:

Select equipment.
Select rental duration.
Calculate rental fee.
Add refundable deposit.
Submit booking.
Simulate payment.
Generate booking ID.

Use INR (₹) throughout the application.

Use Indian date formatting.

Clearly mark all payment processing as simulated. Do not claim that real money is being collected.

Do not integrate real payment credentials or real payment processing in this demo.

9. Customer Account Dashboard

Create a customer dashboard with:

Profile
My Orders
My Rentals
Rental Return Dates
Wishlist
Booking History
Payment History
Support Requests
Notifications

Allow users to track orders and rental requests.

Include a student/researcher profile type and an institution profile type.

10. Visual Design

The platform should look like a premium technology-focused B2B marketplace.

Design inspiration:

IndiaMART
OLX
Alibaba
Modern SaaS dashboards
Professional scientific equipment catalogs

However, create an original visual identity.

Visual direction:

Navy blue and white primary palette.
Electric blue accents.
Subtle teal highlights.
Light grey backgrounds.
Clean cards.
Modern typography.
Professional product photography.
Minimal gradients.
Clear visual hierarchy.
Responsive layouts.

Avoid:

Cartoonish designs.
Excessive animations.
Generic startup landing pages.
Overcrowded interfaces.
Excessive rounded cards.
Placeholder-looking dashboards.

Use Lucide-style icons.

Ensure the application works well on desktop, tablet and mobile.

11. Demo Data

Populate the application with realistic sample data.

Create at least:

8 semiconductor products.
8 laboratory and testing equipment products.
8 reusable electronic/e-waste products.

Create realistic fictional product names, manufacturer names, model numbers, descriptions, prices and specifications.

Include a mix of:

Available for purchase.
Available for rental.
Available for both.
Reserved.
Currently rented.
Sold.
Inspection pending.

Add sample suppliers from Gujarat.

Include sample customers from Ahmedabad, Surat, Vadodara, Rajkot and Gandhinagar.

Create sample acquisition requests, inspection records, orders, rental bookings and returns.

Clearly identify sample data as demonstration data.

Use realistic INR pricing without implying actual market quotations.

12. Functional Requirements

This is extremely important.

All major UI interactions must work.

Implement:

Working navigation.
Search and filters.
Product detail pages.
Add to cart.
Wishlist.
Buy workflow.
Rental booking workflow.
Rental date calculation.
Availability checking.
Supplier submission form.
Acquisition status tracking.
Admin inspection workflow.
Equipment approval.
Inventory management.
Price editing.
Order management.
Return management.
Customer dashboard.
Supplier dashboard.
Notifications.
Dashboard analytics.

Use persistent database storage if supported by the development platform.

If a real backend is unavailable, use a local persistent data store for the demo and ensure that state changes are reflected across all relevant pages.

Do not create buttons that do nothing.

Do not use fake loading animations to disguise non-functional actions.

Add form validation and useful success/error messages.

13. Authentication and Roles

Implement a demo login experience with:

Admin login
Customer login
Supplier login

Provide convenient demo accounts or role-switching controls so a presenter can quickly demonstrate all three experiences.

Clearly mark demo credentials as demonstration-only.

Ensure users see the correct dashboard for their role.

14. Demo Presentation Mode

The application must be suitable for presenting to:

Investors
Colleges
Universities
Research institutions
Industrial companies
Potential business partners

Create a polished first impression.

The presenter should be able to demonstrate this complete journey:

A company submits unused equipment.
Admin reviews the submission.
Admin schedules and completes inspection.
Admin certifies the equipment.
Admin acquires the equipment and records its cost.
Admin lists the equipment for sale and rental.
A student discovers the equipment.
The student rents it for a selected period.
Admin approves the rental.
Customer tracks the rental.
Admin processes the equipment return.
The dashboard reflects updated inventory and revenue data.

Make this journey functional using sample data.

15. Technical Quality

Use a modern, maintainable application architecture.

Suggested stack:

React / Next.js
TypeScript
Tailwind CSS
Reusable components
Supabase or equivalent backend if supported
Responsive design

Use clean data models for:

Users
Companies
Equipment
Equipment units
Acquisitions
Inspections
Certifications
Inventory
Products
Orders
Rentals
Returns
Payments
Notifications

Separate frontend, business logic and data access.

Implement role-based access controls where supported.

Never expose admin-only information to ordinary customers.

16. Final Deliverable

Build the complete working application.

Do not stop after creating the homepage.

Do not return just a design proposal or wireframe.

Build the actual interactive experience with functional pages, realistic demo data, working workflows and consistent navigation.

Prioritize these three areas:

Beautiful and trustworthy customer marketplace.
Complete operational admin dashboard.
End-to-end equipment acquisition, inspection, resale and rental workflow.

The result should look and behave like an early-stage technology startup's real product, ready for a live demonstration.