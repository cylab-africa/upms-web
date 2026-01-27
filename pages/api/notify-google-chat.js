/**
 * API Route: Notify Google Chat
 *
 * This endpoint sends notifications to Google Chat when a demo is requested.
 * It keeps the webhook URL secure on the server side.
 */

export default async function handler(req, res) {
    // Only allow POST requests
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    try {
        const { name, email, organization, preffered_date, message } = req.body;

        // Validate required fields
        if (!name || !email || !preffered_date || !message) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        // Format the date nicely
        const formattedDate = new Date(preffered_date).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        // Google Chat webhook URL (store in environment variable for security)
        const webhookUrl = process.env.GOOGLE_CHAT_WEBHOOK_URL;

        if (!webhookUrl) {
            console.error('Google Chat webhook URL not configured');
            return res.status(500).json({ error: 'Notification service not configured' });
        }

        // Create Google Chat message with Cards format
        const chatMessage = {
            cardsV2: [
                {
                    cardId: "demo-request-card",
                    card: {
                        header: {
                            title: "🎯 New Demo Request",
                            subtitle: "Someone wants to see UPMS in action!",
                            imageUrl: "https://img.icons8.com/color/96/calendar--v1.png",
                            imageType: "CIRCLE"
                        },
                        sections: [
                            {
                                header: "Contact Information",
                                widgets: [
                                    {
                                        decoratedText: {
                                            topLabel: "Name",
                                            text: name,
                                            startIcon: {
                                                knownIcon: "PERSON"
                                            }
                                        }
                                    },
                                    {
                                        decoratedText: {
                                            topLabel: "Email",
                                            text: email,
                                            startIcon: {
                                                knownIcon: "EMAIL"
                                            },
                                            button: {
                                                text: "Send Email",
                                                onClick: {
                                                    openLink: {
                                                        url: `mailto:${email}`
                                                    }
                                                }
                                            }
                                        }
                                    },
                                    ...(organization ? [{
                                        decoratedText: {
                                            topLabel: "Organization",
                                            text: organization,
                                            startIcon: {
                                                knownIcon: "BOOKMARK"
                                            }
                                        }
                                    }] : [])
                                ]
                            },
                            {
                                header: "Demo Details",
                                widgets: [
                                    {
                                        decoratedText: {
                                            topLabel: "Preferred Date",
                                            text: formattedDate,
                                            startIcon: {
                                                knownIcon: "INVITE"
                                            }
                                        }
                                    },
                                    {
                                        textParagraph: {
                                            text: `<b>Message:</b><br>${message}`
                                        }
                                    }
                                ]
                            },
                            {
                                widgets: [
                                    {
                                        buttonList: {
                                            buttons: [
                                                {
                                                    text: "Reply via Email",
                                                    onClick: {
                                                        openLink: {
                                                            url: `mailto:${email}?subject=Demo Request Follow-up&body=Hi ${name},%0D%0A%0D%0AThank you for requesting a demo of UPMS!`
                                                        }
                                                    }
                                                }
                                            ]
                                        }
                                    }
                                ]
                            }
                        ]
                    }
                }
            ]
        };

        // Send notification to Google Chat
        const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8',
            },
            body: JSON.stringify(chatMessage),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Google Chat API error:', errorText);
            throw new Error('Failed to send Google Chat notification');
        }

        return res.status(200).json({
            success: true,
            message: 'Notification sent successfully'
        });

    } catch (error) {
        console.error('Error sending Google Chat notification:', error);
        return res.status(500).json({
            error: 'Failed to send notification',
            details: error.message
        });
    }
}
