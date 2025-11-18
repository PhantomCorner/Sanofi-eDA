let currentAccountId = null;

// Initialize
(function () {
	getCurrentAccountId(function (accountId) {
		currentAccountId = accountId;
		if (accountId) {
			getApprovedEmailConsent(accountId, function (consent) {
				if (consent) {
					handleConsent(consent);
				} else {
					getAccountFallback(accountId);
				}
			});
		} else {
			updateUI('No Account context detected.', 'unknown');
		}
	});
})();

/** --- STEP 1: Get Account ID --- */
function getCurrentAccountId(callback) {
	if (typeof com === 'undefined' || !com.veeva || !com.veeva.clm) {
		updateUI('Veeva CLM API not available.', 'unknown');
		return callback(null);
	}
	com.veeva.clm.getDataForCurrentObject('Account', 'Id', function (result) {
		callback(result.success ? result.Account.Id : null);
	});
}

/** --- STEP 2: Get current consent --- */
function getApprovedEmailConsent(accountId, callback) {
	const query = {
		object: 'multichannel_consent__v',
		fields: ['Id', 'Opt_Type_vod__c', 'Opt_Expiration_Date_vod__c'],
		where:
			"Account_vod__c = '" +
			accountId +
			"' AND Channel_vod__c = 'Approved Email' " +
			'AND (Opt_Expiration_Date_vod__c = null OR Opt_Expiration_Date_vod__c > TODAY)',
		limit: 1,
	};
	com.veeva.clm.request(query, function (response) {
		if (response.success && response.multichannel_consent__v.length > 0) {
			callback(response.multichannel_consent__v[0]);
		} else {
			callback(null);
		}
	});
}

/** --- STEP 3: Interpret and show consent --- */
function handleConsent(consent) {
	const optType = consent.Opt_Type_vod__c;
	if (optType === 'Opt_In_vod')
		updateUI('✅ Opted IN for Approved Email', 'in');
	else if (optType === 'Opt_Out_vod')
		updateUI('🚫 Opted OUT of Approved Email', 'out');
	else updateUI('⚙️ Unknown consent type', 'unknown');
}

/** --- STEP 4: Capture new consent --- */
function captureConsent(optType) {
	if (!currentAccountId) {
		updateUI('No Account context available.', 'unknown');
		return;
	}

	const now = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
	const record = {
		object: 'multichannel_consent__v',
		fields: {
			Account_vod__c: currentAccountId,
			Channel_vod__c: 'Approved Email',
			Opt_Type_vod__c: optType,
			Opt_Expiration_Date_vod__c: null,
			Captured_Date_vod__c: now,
		},
	};

	com.veeva.clm.createRecord(record, function (result) {
		if (result.success) {
			if (optType === 'Opt_In_vod') updateUI('✅ Opted IN successfully!', 'in');
			else updateUI('🚫 Opted OUT successfully!', 'out');
		} else {
			console.error('Error creating consent record:', result);
			updateUI('⚠️ Unable to save consent (check offline access).', 'unknown');
		}
	});
}

/** --- STEP 5: Account fallback if consent not available --- */
function getAccountFallback(accountId) {
	com.veeva.clm.getDataForObject(
		'Account',
		accountId,
		'Approved_Email_Opt_Type__c',
		function (result) {
			if (result.success && result.Account.Approved_Email_Opt_Type__c) {
				const val = result.Account.Approved_Email_Opt_Type__c;
				if (val === 'Opt_In_vod')
					updateUI('✅ Opted IN (via Account field)', 'in');
				else if (val === 'Opt_Out_vod')
					updateUI('🚫 Opted OUT (via Account field)', 'out');
				else updateUI('⚙️ Unknown consent (Account field)', 'unknown');
				updateUI(JSON.stringify(result), null, 'obj');
			} else {
				updateUI('⚠️ No consent data found.', 'unknown');
			}
		}
	);
}

/** --- UI Update Helper --- */
function updateUI(message, statusClass, id = 'status') {
	const el = document.getElementById(id);
	el.textContent = message;
	el.className = statusClass;
}
