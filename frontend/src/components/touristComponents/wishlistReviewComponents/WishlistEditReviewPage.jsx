import React, { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    ButtonSx,
    DivStyle,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx,
    CenterBoxSx, TitleTypoSx, BackButtonSx, TextFieldSx
} from "./WishlistEditReviewPage.styles";
import {
    Box, Typography, Button,
    TextField, Rating
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import { Client } from '@stomp/stompjs';

const WishlistEditReviewPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem('touristId');

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("");
    const [message, setMessage] = useState("");
    const handleCloseSnackbar = () => {
        setOpen(false);
    };

    const handleNavClick = (label) => {
        const routeMap = {
            "Obiective Turistice": "/tourist",
            "Clasament": "/tourist/leaderboard",
            "Favorite": "/tourist/wishlist",
            "Notificări": "/tourist/notifications",
            "Obiective din apropiere": "/tourist/nearbyAttractions"
        };

        const targetRoute = routeMap[label];
        if (targetRoute) {
            navigate(`${targetRoute}?id=${loggedInUserId}`, { state: location.state.person });
        }
    };
    const handleNavLogOut = useCallback(() => {
        localStorage.setItem('auth', 'false');
        localStorage.removeItem('touristId');
        localStorage.removeItem('token');
        navigate('/');
    }, [navigate]);
    useEffect(() => {
        // If the clientId in the URL doesn't match the logged-in clientId, log out
        if (!loggedInUserId || userIdFromUrl !== loggedInUserId) {
            handleNavLogOut();
        }
    }, [userIdFromUrl, loggedInUserId, handleNavLogOut]);

    const [comment, setComment] = useState("");
    const [rating, setRating] = useState(null);
    const reviewRegex = /^.{10,}$/;
    const [wrongReviewFormat, setWrongReviewFormat] = useState(false);
    const [wrongRatingFormat, setWrongRatingFormat] = useState(false);

    useEffect(() => {
        const fetchReview = async () => {
            try {
                const response = await axios.get(`http://localhost:8080/tourist/attraction/review`, {
                    params: {
                        attractionId: location.state.attraction.id,
                        id: loggedInUserId,
                    },
                    headers: {
                        "content-type": "application/json",
                        "Accept": "application/json",
                        Authorization: `Bearer ${localStorage.getItem("token")}`
                    }
                });
                setComment(response.data.comment);
                setRating(response.data.rating);
                setOpen(true);
                setSeverity("success");
                setMessage("Review-ul a fost încărcat cu succes!");
            } catch (error) {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare la încărcarea recenziei.");
            }
        };

        fetchReview();
    }, [location.state, loggedInUserId]);

    const handleEdit = async () => {
        if (comment === "" || rating === null) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Toate câmpurile sunt obligatorii.");
        } else if (wrongReviewFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Comentariul trebuie sa aiba cel putin 10 litere.");
        } else if (wrongRatingFormat) {
            setOpen(true);
            setSeverity("warning");
            setMessage("Rating-ul trebuie sa fie intre 1 si 5 stele.");
        } else {
            const formData = {
                comment:comment,
                rating: rating,
                id_user: loggedInUserId,
                id_objective: location.state.attraction.id
            }

            await axios.put(`http://localhost:8080/tourist/editReview`, formData, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                },
            })
                .then((response) => {
                    setOpen(true);
                    setSeverity("success");
                    setMessage(response.data);

                    setTimeout(() => {
                        navigate(`/tourist/wishlist/viewDetailsAttraction?id=${loggedInUserId}`, { state: location.state });
                    }, 1000);
                }).catch(() => {
                    setOpen(true);
                    setSeverity("error");
                    setMessage("Eroare de conectare la server!");
                });
        }
    };

    const handleBack = () => {
        const stateData = {
            person: location.state.person,
            attraction: location.state.attraction
        }
        navigate(`/tourist/wishlist/viewDetailsAttraction?id=${loggedInUserId}`, {state: stateData});
    };

    useEffect(() => {
        const client2 = new Client({
            brokerURL: 'ws://localhost:8080/ws',
            reconnectDelay: 5000,
            onConnect: () => {
                console.log('Connected to STOMP server 2');

                client2.subscribe('/topic/notification/' + loggedInUserId, (message) => {
                    if (message.body) {
                        console.log('Received notification:', JSON.parse(message.body));
                        const newNotif = JSON.parse(message.body);

                        // Preluăm notificările existente din localStorage (sau listă goală)
                        const existingNotifs = JSON.parse(localStorage.getItem("notifications")) || [];

                        // Adăugăm noua notificare
                        const updatedNotifs = [...existingNotifs, newNotif];

                        // Salvăm notificările actualizate și setăm indicatorul de notificare nouă
                        localStorage.setItem("notifications", JSON.stringify(updatedNotifs));
                        localStorage.setItem("newNotification", "true");
                        setHasNewNotification(localStorage.getItem("newNotification") === "true");
                    }
                });

            },
            onStompError: (frame) => {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare la conectarea la websocket.");

                console.error('Broker error:', frame.headers['message']);
                console.error('Details:', frame.body);
            }
        });

        client2.activate();

        return () => {
            client2.deactivate(); // Cleanup la dezactivare componentă
        };
    }, [loggedInUserId]);

    const [hasNewNotification, setHasNewNotification] = useState(localStorage.getItem("newNotification") === "true");

    return (
        <div className="wishlistEditReviewPage" style={DivStyle}>
            <Box sx={NavbarBoxSx}>
                {/* Left: Nume */}
                <Typography sx={LogoTextSx}>TravelPoints</Typography>
                {/* Center: Nav buttons */}
                <Box sx={NavbarCenterSx}>
                    {["Obiective Turistice", "Clasament", "Favorite", "Notificări", "Obiective din apropiere"].map((label) => {
                        const routeMap = {
                            "Obiective Turistice": "/tourist",
                            "Clasament": "/tourist/leaderboard",
                            "Favorite": "/tourist/wishlist",
                            "Notificări": "/tourist/notifications",
                            "Obiective din apropiere": "/tourist/nearbyAttractions"
                        };

                        const route = routeMap[label];
                        const isActive = location.pathname === route;

                        const isNotification = label === "Notificări";
                        const showDot = isNotification && hasNewNotification;

                        return (
                            <Button
                                key={label}
                                sx={{
                                    ...NavButtonSx,
                                    ...(isActive && { background: "#3E3F5B" }),
                                    position: "relative"
                                }}
                                onClick={() => handleNavClick(label)}
                            >
                                {label}
                                {showDot && (
                                    <Box
                                        sx={{
                                            position: "absolute",
                                            top: 0,
                                            right: 0,
                                            width: 10,
                                            height: 10,
                                            backgroundColor: "red",
                                            borderRadius: "50%"
                                        }}
                                    />
                                )}
                            </Button>
                        );
                    })}
                </Box>
                {/* Right: Sign In */}
                <Button sx={SignInButtonSx} onClick={handleNavLogOut}>Deconectează-te</Button>
            </Box>
            <Box sx={CenterBoxSx}>
                <Button sx={BackButtonSx} onClick={handleBack}>{"< Înapoi"}</Button>
                <Typography sx={TitleTypoSx}>
                    Editează Review-ul
                </Typography>
                <TextField
                    id="commnetField"
                    label="Comment"
                    name="commentField"
                    required
                    value={comment}
                    onChange={(e) => {
                        const comment = e.target.value;
                        setComment(comment);
                        if (comment === "") {
                            setWrongReviewFormat(false);
                        } else if (!reviewRegex.test(comment)) {
                            setWrongReviewFormat(true);
                        } else {
                            setWrongReviewFormat(false);
                        }
                    }}
                    sx={TextFieldSx}
                    error={wrongReviewFormat}
                    helperText={wrongReviewFormat ? "Comentariul trebuie sa aibă cel puțin 10 litere." : " "}
                />
                <Rating
                    name="half-rating"
                    defaultValue={0.0}
                    precision={1.0}
                    value={rating}
                    onChange={(event, newValue) => {
                        setRating(newValue);
                        if (newValue === null || newValue < 1 || newValue > 5) {
                            setWrongRatingFormat(true);
                        } else {
                            setWrongRatingFormat(false);
                        }
                    }}
                    error={wrongRatingFormat}
                    helperText={wrongRatingFormat ? "Rating-ul trebuie sa fie între 1 și 5 stele." : " "}
                />
                <Button sx={ButtonSx} onClick={handleEdit}>Salvează</Button>
            </Box>
            <CustomizedSnackbars
                open={open}
                severity={severity}
                message={message}
                onClose={handleCloseSnackbar}
            />
        </div>
    );
}

export default WishlistEditReviewPage;
