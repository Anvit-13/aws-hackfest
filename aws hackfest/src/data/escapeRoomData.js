export const ESCAPE_ROOMS = [
  {
    id: 'vault',
    number: 1,
    title: 'Room 1: Password Vault',
    badge: 'Vault Keeper',
    xp: 200,
    scenario:
      'A locked server requires a new master passphrase that can withstand an offline GPU cluster running 10 billion guesses per second.',
    question: 'Which passphrase is strongest against modern cracking?',
    mentorHint:
      'Attackers run rule-based dictionary lists before brute-forcing. Look for length and unrelated random words—not simple symbol swaps like @ or 0.',
    options: [
      {
        label: 'P@ssw0rd2026!',
        correct: false,
        note: 'Classic l33t substitution + year mask—cracked in seconds by automated GPU rules.',
      },
      {
        label: 'College12345!',
        correct: false,
        note: 'Predictable Word + ASCII sequence + symbol pattern attackers test first.',
      },
      {
        label: 'cobalt-lantern-orbit-74#',
        correct: true,
        note: 'Long, random multi-word passphrase whose entropy outlasts GPU cracking for centuries.',
      },
    ],
    attackSteps: [
      'Attackers first feed massive leaked wordlists (like RockYou or SecLists 10k) into cracking tools such as Hashcat.',
      'Automated l33t-speak and mask rules immediately rewrite base words (`a→@`, `o→0`, appending `2026!`), breaking predictable `[Word][Year][Symbol]` passwords in seconds.',
      'A GPU cluster tests billions of combinations per second—only length combined with true randomness pushes the search space into astronomical territory.',
    ],
    goldenRule:
      'Length + randomness beats clever substitutions every time: aim for 16+ characters or 4+ unrelated random words.',
  },
  {
    id: 'phishing',
    number: 2,
    title: 'Room 2: Phishing Lab',
    badge: 'Phish Spotter',
    xp: 200,
    scenario:
      'An email from "security@paypa1-support.net" warns your account will be permanently suspended in 15 minutes unless you verify your login using the attached button.',
    question: 'What is the safest next move?',
    mentorHint:
      'Look closely at the sender domain (`paypa1-support.net` uses the digit `1` instead of `l`) and notice the artificial urgency designed to make you rush.',
    options: [
      {
        label: 'Click the button quickly to inspect the page before entering anything',
        correct: false,
        note: 'Even visiting phishing links can fingerprint your device or trick you with fake padlock icons.',
      },
      {
        label: 'Ignore the link and open the official site or app directly via bookmark',
        correct: true,
        note: 'Bypassing email links cuts off fake login pages completely and verifies the real status.',
      },
      {
        label: 'Reply asking whether the alert is genuine',
        correct: false,
        note: 'Replying confirms your email is monitored and invites more convincing follow-up scams.',
      },
    ],
    attackSteps: [
      'Attackers register lookalike domains (typosquatting like `paypa1-support.net`) and spoof display names so the message looks official at a glance.',
      'They manufacture urgency or fear ("suspended in 15 minutes!") to short-circuit critical thinking and push you to click quickly.',
      'The link opens a pixel-perfect clone of the real login page; anything you type is sent straight to the attacker\'s server, often relaying you to the real site so you never notice.',
    ],
    goldenRule:
      'Never log in through a link sent by email or SMS—always navigate independently via your bookmark or official app.',
  },
  {
    id: 'otp',
    number: 3,
    title: 'Room 3: OTP & Social Engineering',
    badge: 'Vishing Shield',
    xp: 200,
    scenario:
      'Someone calls claiming to be your bank\'s fraud desk. They read the last 4 digits of your card and ask for the 6-digit OTP just sent to your phone to "cancel a suspicious transfer."',
    question: 'How do you handle the call?',
    mentorHint:
      'Legitimate banks already have internal tools to freeze fraud—they will never ask you to read back a live one-time code.',
    options: [
      {
        label: 'Share the OTP so they can reverse the transfer in time',
        correct: false,
        note: 'That OTP authorizes the attacker\'s real-time transfer or account takeover.',
      },
      {
        label: 'Hang up immediately and call the official number printed on your card',
        correct: true,
        note: 'Caller ID is easily spoofed—initiating the call yourself verifies you are speaking with the real bank.',
      },
      {
        label: 'Ask them to confirm your email address before sharing the code',
        correct: false,
        note: 'Partial card digits and emails are commonly available in old data breaches.',
      },
    ],
    attackSteps: [
      'Vishing (voice phishing) callers spoof legitimate bank phone numbers and use leaked personal details (name, email, last 4 digits) to build instant trust.',
      'While keeping you on the line, they trigger a real password reset or bank transfer on their own screen, causing your phone to receive a genuine OTP.',
      'Once you read that live code aloud, the attacker enters it within seconds to complete the takeover or fraudulent payment.',
    ],
    goldenRule:
      'Treat every OTP like your house key: hang up and call back using an official number you looked up yourself.',
  },
  {
    id: 'wifi',
    number: 4,
    title: 'Room 4: Public Wi-Fi Maze',
    badge: 'Signal Navigator',
    xp: 200,
    scenario:
      'At an airport, you spot two open networks: "Airport_Free_WiFi" and "Airport_FREE_WiFi_5G_FAST" with no password. You need to access your banking portal immediately.',
    question: 'What is the safest way to connect?',
    mentorHint:
      'Open networks with similar names are a classic red flag for rogue "Evil Twin" hotspots. Think about which connection bypasses local Wi-Fi altogether.',
    options: [
      {
        label: 'Switch to your mobile data hotspot (or a trusted VPN)',
        correct: true,
        note: 'Cellular data bypasses rogue local hotspots and keeps traffic isolated from nearby sniffers.',
      },
      {
        label: 'Join the faster open network and browse in Incognito mode',
        correct: false,
        note: 'Incognito only prevents local browser history—it does not encrypt or verify the Wi-Fi link.',
      },
      {
        label: 'Connect anyway and click through any certificate warnings',
        correct: false,
        note: 'Bypassing TLS/HTTPS warnings hands your session straight to an interceptor.',
      },
    ],
    attackSteps: [
      'Attackers set up an "Evil Twin" rogue hotspot mimicking a legitimate venue name with a stronger signal so devices connect automatically.',
      'On an unencrypted or attacker-controlled network, they can eavesdrop on DNS lookups, inject fake captive portals, or attempt man-in-the-middle (MITM) interception.',
      'Even when a site uses HTTPS, a compromised network can still steer users to lookalike domains, leak metadata, or exploit misconfigured apps—HTTPS alone does not prove the network itself is trustworthy.',
    ],
    goldenRule:
      'Never trust lookalike open Wi-Fi for sensitive logins—use mobile data or a reputable VPN and never ignore browser security warnings.',
  },
  {
    id: 'rescue',
    number: 5,
    title: 'Room 5: Digital Identity Rescue',
    badge: 'Incident Responder',
    xp: 200,
    scenario:
      'You discover an attacker logged into your social account and tried resetting passwords on your connected apps. Your recovery email may also be exposed.',
    question: 'Which recovery sequence actually locks the attacker out for good?',
    mentorHint:
      'Think about the root of trust: if someone still holds your recovery email or an active browser session, what happens right after you change one app\'s password?',
    options: [
      {
        label: 'Change only the social media password and stay logged in everywhere',
        correct: false,
        note: 'Active session tokens and a compromised recovery email let the attacker walk right back in.',
      },
      {
        label: 'Secure your recovery email first, revoke all active sessions, then change passwords & enable MFA',
        correct: true,
        note: 'Locking down the root email and killing active sessions cuts off every re-entry path.',
      },
      {
        label: 'Post a warning to friends and wait a few days to see if it stops',
        correct: false,
        note: 'Delaying gives the attacker time to lock you out permanently and pivot to banking.',
      },
    ],
    attackSteps: [
      'Email is the master key to your digital identity: almost every other service trusts "Forgot Password" links sent to your inbox.',
      'If you only reset one social password while an attacker still controls your email—or while their old login session token stays active—they can silently trigger another reset or keep acting as you.',
      'Proper incident response follows strict order: secure the recovery email (password + MFA + forwarding rules), revoke all active sessions/devices, then rotate passwords and enable MFA across linked accounts.',
    ],
    goldenRule:
      'Recovery order matters: lock down your primary email and revoke active sessions FIRST, then rotate passwords and enable MFA.',
  },
];

