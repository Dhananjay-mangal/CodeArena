const cookieOptions = (maxAge) => {
    const secure = process.env.COOKIE_SECURE !== undefined
        ? process.env.COOKIE_SECURE === "true"
        : process.env.NODE_ENV === "production";
    const sameSite = process.env.COOKIE_SAMESITE || (secure ? "none" : "lax");

    const options = {
        httpOnly: true,
        secure,
        sameSite,
        path: "/"
    };

    if (maxAge !== undefined) {
        options.maxAge = maxAge;
    }

    return options;
};

export { cookieOptions };