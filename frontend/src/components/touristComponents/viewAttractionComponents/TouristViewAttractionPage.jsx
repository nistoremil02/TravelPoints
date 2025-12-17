import React, {useCallback, useEffect, useState} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    ButtonSx,
    DivStyle,
    RightBoxSx,
    LogoTextSx,
    NavbarBoxSx,
    NavbarCenterSx,
    NavButtonSx,
    SignInButtonSx, LeftBoxSx,
    CenterBoxSx, ImageStyle, TitleTypoSx, TypoSx, FavoriteBoxSx, FavoriteIconBoxSx,
    BackButtonSx, emailBox, subjectEmail, messageEmail
} from "./TouristViewAttractionPage.styles";
import {
    Rating, Stack, Button,
    Box, List, ListItem, Divider,
    ListItemText, Typography, TextField
} from "@mui/material";
import CustomizedSnackbars from "../../../commons/CustomizedSnackbars";
import axios from "axios";
import FavoriteIcon from "@mui/icons-material/Favorite";
import dayjs from "dayjs";
import { Client } from '@stomp/stompjs';

const TouristViewAttractionPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const userIdFromUrl = queryParams.get('id');
    const loggedInUserId = localStorage.getItem('touristId');

    const [open, setOpen] = useState(false);
    const [severity, setSeverity] = useState("")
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

    const [reviewsAll, setReviewsAll] = useState([]);
    const [comment, setComment] = useState("");
    const [rating, setRating] = useState("");
    const [showForm, setShowForm] = useState(false);
    const reviewRegex = /^.{10,}$/;
    const [wrongReviewFormat, setWrongReviewFormat] = useState(false);
    const [wrongRatingFormat, setWrongRatingFormat] = useState(false);

    const [photo, setPhoto] = useState(null);
    const [audio, setAudio] = useState(null);
    const [favorite, setFavorite] = useState(false);

    const [reviewExists, setReviewExists] = useState(false);

    useEffect(() => {
        setPhoto(location.state.attraction.photo);
        setAudio(location.state.attraction.audio);
        setFavorite(location.state.attraction.favorite);

        const fetchData = async () => {
            const fetchReviews = async () => {
                try {
                    const response = await axios.get(`http://localhost:8080/tourist/attraction/reviews`, {
                        params: {
                            attractionId: location.state.attraction.id,
                        },
                        headers: {
                            "content-type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                    });
                    setReviewsAll(response.data);
                } catch (error) {
                    setOpen(true);
                    setSeverity("error");
                    setMessage("Eroare la încărcarea recenziilor: ", error.message);
                }
            };

            const checkIfReviewExists = async () => {
                try {
                    const response = await axios.get('http://localhost:8080/tourist/hasReview', {
                        params: {
                            attractionId: location.state.attraction.id,
                            id: loggedInUserId
                        },
                        headers: {
                            "content-type": "application/json",
                            Authorization: `Bearer ${localStorage.getItem("token")}`
                        }
                    });
                    return response.data;
                } catch (error) {
                    console.error("Error checking review existence:", error);
                    return false;
                }
            };

            await fetchReviews();
            const reviewExists = await checkIfReviewExists();
            setReviewExists(reviewExists);
        };

        fetchData();
    }, [location.state, loggedInUserId]);

    const getPhotoPreview = () => {
        if (!photo) return null;

        if (typeof photo === 'string') {
            return `data:image/jpeg;base64,${photo}`;
        }

        return URL.createObjectURL(photo);
    };
    const getAudioPreview = () => {
        if (!audio) return null;

        if (typeof audio === 'string') {
            return `data:audio/mpeg;base64,${audio}`;
        }

        return URL.createObjectURL(audio);
    };

    const handleCreate = async () => {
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
                id_objective: location.state.attraction.id,
            }

            console.log("Comment",comment);
            console.log("Rating",rating);
            console.log("id_user",loggedInUserId);
            console.log("id_objective",location.state.attraction.id);

            await axios.post(`http://localhost:8080/tourist/createReview`, formData, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response: any) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setTimeout(() => {
                    navigate(`/tourist/viewDetailsAttraction?id=${loggedInUserId}`, { state: location.state });
                }, 1000);
            }).catch((error: any) => {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare server: ",error.message);
            });
        }
    };

    const handleEditReviewClick = async () => {
        const stateData = {
            person: location.state.person,
            attraction: location.state.attraction
        }
        navigate(`/tourist/viewDetailsAttraction/editReview?id=${loggedInUserId}`, {state: stateData});
    };

    const handleAddToFavorite = async () => {
        if(loggedInUserId === null || location.state.attraction === null){
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la adăugarea obiectivului la favorite.");
        } else {
            const data = {
                id_user: location.state.person.id,
                id_objective: location.state.attraction.id
            }

            await axios.post(`http://localhost:8080/wishlist/addToWishlist`, data, {
                headers: {
                    "content-type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setFavorite(true);
            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleRemoveFromFavorite = async () => {
        if(loggedInUserId === null || location.state.attraction === null){
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la scoaterea obiectivului de la favorite.");
        } else {
            const data = {
                id_user: location.state.person.id,
                id_objective: location.state.attraction.id
            }

            await axios.post(`http://localhost:8080/wishlist/removeFromWishlist`, data, {
                headers: {
                    "content-type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);

                setFavorite(false);
            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const handleBack = () => {
        navigate(`/tourist?id=${loggedInUserId}`, {state: location.state.person});
    };

    const [offer, setOffer] = useState(null);

    useEffect(() => {
        if(location.state.attraction.hasOffer){
            axios.get(`http://localhost:8080/offer/findById_objective/${location.state.attraction.id}`, {
                headers: {
                    "content-type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOffer(response.data);
            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage("Eroare la găsirea ofertei.");
            });
        }
    }, [location.state]);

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

    const [subject, setSubject] = useState('');
    const [emailMessage, setEmailMessage] = useState('');

    const handleSendEmail = async (e) => {
        e.preventDefault();
        if(loggedInUserId === null ){
            setOpen(true);
            setSeverity("error");
            setMessage("Eroare la trimiterea email-ului.");
        } else {
            const data = {
                email: location.state.person.email,
                subject: subject,
                message: emailMessage,
            }
            console.log(location.state.person.email);
            console.log(subject);
            console.log(data.message);

            await axios.post(`http://localhost:8080/auth/sendContactEmail`, data, {
                headers: {
                    "content-type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`
                }
            }).then((response) => {
                setOpen(true);
                setSeverity("success");
                setMessage(response.data);
            }).catch((error) => {
                setOpen(true);
                setSeverity("error");
                setMessage(error.response.data);
            });
        }
    };

    const [city, setCity] = useState(null);
    const attractionLocation = location.state.attraction.location;

    useEffect(() => {
        const fetchCityName = async () => {
            if (attractionLocation.type === "Point") {
                const [lng, lat] = attractionLocation.coordinates;

                try {
                    const response = await axios.get("https://nominatim.openstreetmap.org/reverse", {
                        params: {
                            format: "json",
                            lat: lat,
                            lon: lng,
                            zoom: 10,
                            addressdetails: 1,
                        },
                        headers: {
                            "Accept-Language": "ro"
                        }
                    });

                    const address = response.data.address;
                    setCity(address.city || address.town || address.village || "Locație necunoscută");
                } catch (error) {
                    console.error("Eroare la obținerea orașului:", error);
                    setCity("Locație necunoscută");
                }
            }
        };

        fetchCityName();
    }, [attractionLocation]);
    const isPoint = attractionLocation.type === "Point";

    return (
        <div className="touristViewAttractionPage" style={DivStyle}>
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
                <Box sx={LeftBoxSx}>
                    <Typography sx={TitleTypoSx}>{location.state.attraction.name}</Typography>
                    <Typography
                        sx={{...TypoSx, mb: "10px"}}>Categorie: {location.state.attraction.category}</Typography>
                    {location.state.attraction.hasOffer && offer ? (
                        <Box sx={{display: "flex", alignItems: "center", gap: "10px", mb: "10px"}}>
                            <Typography sx={TypoSx}>Preţ: </Typography>
                            <Typography sx={{
                                ...TypoSx,
                                textDecoration: "line-through"
                            }}>{location.state.attraction.price} RON</Typography>
                            <Typography sx={{color: "#3E3F5B", fontSize: "20px"}}>→</Typography>
                            <Typography sx={{
                                color: "#D32F2F",
                                fontWeight: "bold",
                                fontSize: "20px"
                            }}>{offer.newPrice} RON</Typography>
                            <Typography sx={{fontSize: "14px", color: "#3E3F5B"}}>
                                (Ofertă valabilă în
                                perioada {dayjs(offer.startDate).format("DD.MM.YYYY")} - {dayjs(offer.endDate).format("DD.MM.YYYY")})
                            </Typography>
                        </Box>
                    ) : (
                        <Typography
                            sx={{...TypoSx, mb: "10px"}}>Preţ: {location.state.attraction.price} RON</Typography>
                    )}
                    <>
                        {isPoint && city && (
                            <Typography sx={{ ...TypoSx, mb: "40px" }}>
                                Locaţie: {city}
                            </Typography>
                        )}
                        {!isPoint && (
                            <Typography sx={{ ...TypoSx, mb: "40px" }}>
                                Locaţie: {attractionLocation}
                            </Typography>
                        )}
                    </>
                    <Typography sx={{...TypoSx, mb: "40px"}}>{location.state.attraction.description}</Typography>
                    <audio controls disabled={!audio}>
                        {audio && <source src={getAudioPreview()} type={audio.type}/>}
                        Browserul tău nu suportă redarea audio.
                    </audio>
                    <div>
                        <h2 className="text-xl font-semibold mb-4">Trimite un Email</h2>
                        <form onSubmit={handleSendEmail} style={emailBox}>
                            <div>
                                <label className="block font-medium">Subiect</label>
                                <input
                                    type="text"
                                    style={subjectEmail}
                                    value={subject}
                                    onChange={(e) => setSubject(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block font-medium">Mesaj</label>
                                <textarea
                                    style={messageEmail}
                                    rows="4"
                                    value={emailMessage}
                                    onChange={(e) => setEmailMessage(e.target.value)}
                                    required
                                />
                            </div>
                            <Button sx={ButtonSx} type="submit">
                                Trimite
                            </Button>
                        </form>
                    </div>

                </Box>
                <Box sx={RightBoxSx}>
                    <Box sx={FavoriteBoxSx}>
                        {!favorite ? (
                            <Button sx={ButtonSx} onClick={handleAddToFavorite}>Adaugă la favorite</Button>
                        ) : (
                            <Button sx={ButtonSx} onClick={handleRemoveFromFavorite}>Scoate de la favorite</Button>
                        )}

                        <Box sx={{...FavoriteIconBoxSx, background: favorite ? '#f44336' : '#e0e0e0'}}>
                            <FavoriteIcon sx={{color: '#FFFFFF'}}/>
                        </Box>
                    </Box>

                    {photo && (
                        <img src={getPhotoPreview()} alt={location.state.attraction.name} style={ImageStyle}/>
                    )}

                    <Stack spacing={2} direction="row">
                    {reviewExists ? (
                            <Button sx={ButtonSx} onClick={handleEditReviewClick}>
                                Editează recenzia
                            </Button>
                        ) : (
                            <Button sx={ButtonSx} onClick={() => setShowForm(prevShowForm => !prevShowForm)}>
                                Adaugă o recenzie
                            </Button>
                        )}
                    </Stack>

                    {showForm && !reviewExists && (
                        <div>
                            <Box
                                component="form"
                                sx={{ '& .MuiTextField-root': { m: 1, width: '25ch' } }}
                                noValidate
                                autoComplete="off"
                            >
                                <div>
                                    <TextField
                                        id="commentId"
                                        label="Comentariu"
                                        placeholder="Comentariu"
                                        multiline
                                        maxRows={5}
                                        required
                                        name="comment"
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
                                        error={wrongReviewFormat}
                                        helperText={wrongReviewFormat ? "Formatul recenziei nu este corect." : " "}
                                    />
                                </div>
                            </Box>
                            <Stack spacing={1}>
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
                                    helperText={wrongRatingFormat ? "Formatul rating-ului nu este corect." : " "}
                                />
                            </Stack>

                            <Stack spacing={2} direction="row">
                                <Button sx={ButtonSx} onClick={handleCreate}>Salvează</Button>
                            </Stack>
                        </div>
                    )}

                    {showForm && reviewExists && (
                        <Typography variant="body2" sx={{ color: 'red', marginTop: 2 }}>
                            Ai deja o recenzie pentru această atracție.
                        </Typography>
                    )}

                    <List sx={{ width: '100%', maxWidth: 360, bgcolor: 'background.paper' }}>
                        {reviewsAll.length > 0 ? (
                            reviewsAll.map((review, index) => (
                                <React.Fragment key={index}>
                                    <ListItem alignItems="flex-start">
                                        <ListItemText
                                            primary={`Rating: ⭐ ${review.rating}`}
                                            secondary={
                                                <React.Fragment>
                                                    <Typography
                                                        component="span"
                                                        variant="body2"
                                                        sx={{ color: 'text.primary', display: 'inline' }}
                                                    >
                                                        {review.username} {/* Display user's name */}
                                                    </Typography>
                                                    {` — ${review.comment}`}
                                                </React.Fragment>
                                            }
                                        />
                                    </ListItem>
                                    {index < reviewsAll.length - 1 && <Divider variant="inset" component="li" />}
                                </React.Fragment>
                            ))
                        ) : (
                            <Typography sx={{ m: 2 }} color="text.secondary">
                                Nu există recenzii pentru această atracție.
                            </Typography>
                        )}
                    </List>
                </Box>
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

export default TouristViewAttractionPage;
