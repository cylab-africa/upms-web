export const defaultConfig = {
	mainApi: process.env.NODE_ENV === "production" ? "http://localhost:3000" : "http://localhost:3000",
	MDS_URL: "http://127.0.0.1:4501/capture",
	device: {
		deviceId: "2",
		deviceStatus: "Ready",
		certification: "L0",
		serviceVersion: "0.9.5",
		deviceCode: "b692b595-3523-slap-99fc-bd76e35f190f",
		specVersion:"0.9.5",
		purpose: "",
		error: null,
		firmware: "MOSIP.SLAP.1.0.0.0",
		serviceVersion: "0.9.5",
		deviceSubId: [
			"1", "2", "3"
		],
		callbackId: "",
		digitalId: "",
		env: "Staging",
		serialNo: "1234567890",
		make: "MOSIP",
		model: "SLAP01",
		type: "Finger",
		deviceSubType: "Slap",
		deviceProvider: "MOSIP",
		deviceProviderId: "MOSIP.PROXY.SBI",
		dateTime: ""
	}
}