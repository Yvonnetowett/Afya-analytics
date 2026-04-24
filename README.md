Afyanalytics External Platform Integration Guide
This guide will help you integrate your platform with the Afyanalytics Health Platform. Think of it as your friendly companion for setting up a secure connection between your system and ours.

What's This All About?
We've built this reference implementation to show you exactly how to connect with the Afyanalytics API. It uses a simple two-step handshake process to keep things secure - kind of like a digital secret handshake between your platform and ours.

API Base URL: https://staging.collabmed.net/api/external

What You'll Need Before Starting
Before we dive in, make sure you have these credentials handy:

Platform Name: Test Platform v2

Platform Key: afya_2d00d74512953c933172ab924f5073fa

Platform Secret: e0502a5c052842cf19d0305455437b791d201761c88e2ad641680b2d5d356ba8

How the Authentication Flow Works
Getting authenticated is a straightforward two-step process. Here's what happens:

Step 1: Start the Handshake
Where to send: POST /initiate-handshake

What you send: Your platform credentials and a callback URL where we can reach you

What you get back: A temporary handshake_token that's valid for 15 minutes

Step 2: Complete the Handshake
Where to send: POST /complete-handshake

What you send: The temporary token from Step 1 plus your platform key

What you get back: Your permanent access_token and refresh_token for future API calls

How We Handle Token Expiration
Nobody likes surprises, so we're transparent about timing:

The dashboard shows you exactly when your handshake_token will expire (that expires_at timestamp)

We automatically trigger the completion step right after initiation - no waiting around

If a token does expire (rare, but it happens), our system catches the error and lets you restart the flow with one click. No stress!

What We Built This With
We kept things simple and modern:

Backend: Node.js (version 22 or newer)

Web Framework: Express (for a clean, minimal dashboard)

API Calls: Native Fetch API (no extra dependencies to install)

Configuration: Standard .env file support

Getting Started (It's Easy, Promise!)
Install the dependencies:

bash
npm install
Set up your environment:
The .env file comes pre-filled with the test credentials, so you're ready to go.

Launch the platform:

bash
npm start
Open the dashboard:
Head to http://localhost:3000 in your browser. You'll see a clean dashboard where one click runs through the entire handshake process. You can watch everything happen in real-time!

When Things Go Wrong 
We've got your back. Here's what happens if something goes off-track:

Expired handshake token? No worries - the dashboard will show you exactly what happened and you can try again

Wrong credentials? The API sends back a clear error message so you know what to fix

Network issues or API errors? Our service layer catches everything gracefully - no mysterious crashes