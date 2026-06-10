export class LdapApi {
    static BASE_URL = "/res";
    static pubKey = "044c21a6e6b154883d5bdf2e785a478168b2aa84c2c6a998d9d80537143b8bd4d0d8a15f7e459b0b390572b38d4aa48b658f77742c0965a6efb9dfa8a169039823";

    static getHeaders = () => ({
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.Token}`
    });

    static getBody = (data) => {
        const jsonStr = JSON.stringify(data);

        const encryptStr = SM2Utils.sm2Encrypt(jsonStr, LdapApi.pubKey);
        return JSON.stringify({
            encryptStr: encryptStr
        });
    }

    static loadjs = (url) => {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = url;
            script.onload = resolve;
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    static loadSMcrypto = async () => {
        await LdapApi.loadjs('/lib/smcrypto-1.0.0/lib/crypto-js.js');
        await LdapApi.loadjs('/lib/smcrypto-1.0.0/sm2_new.js');
    }


    /**
     * 添加LDAP用户
     * @param {Object} userData - 用户数据对象
     * @param {string} userData.account - 账号(必填)
     * @param {string} userData.name - 姓名(必填)
     * @param {string} userData.sn - 姓(必填)
     * @param {string} userData.givenname - 名(必填)
     * @param {string} userData.password - 密码(必填)
     * @param {string} [userData.company] - 公司(可选)
     * @param {string} [userData.department] - 部门(可选)
     * @returns {Promise<Object>} 返回添加用户的结果，类型：EntryDataReturn
     */
    static addUser = async (userData) => {
        try {
            const response = await fetch(`${LdapApi.BASE_URL}/ldap/adduser`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(userData),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const data = await response.json();
            return data;
        } catch (error) {
            zlHint.Error("添加用户失败:", error);
            throw error;
        }
    };

    /**
     * 修改LDAP用户信息
     * @param {Object} userData - 用户数据对象
     * @param {string} userData.account - 账号(必填)
     * @param {string} [userData.mail] - 邮箱(可选)
     * @param {string} [userData.company] - 公司(可选)
     * @param {string} [userData.department] - 部门(可选)
     * @param {string} [userData.password] - 密码(可选)
     * @param {string} [userData.name] - 姓名(可选)
     * @returns {Promise<Object>} 返回修改用户的结果，类型：EntryDataReturn
     */
    static modifyUser = async (userData) => {
        try {
            if (!userData.account) {
                throw new Error("账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/modifyuser`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(userData),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const data = await response.json();
            return data;
        } catch (error) {
            zlHint.Error("修改用户失败:", error);
            throw error;
        }
    };

    /**
     * 删除LDAP用户
     * @param {Object} userData - 用户数据对象
     * @param {string} userData.account - 账号(必填)
     * @returns {Promise<Object>} 返回删除用户的结果
     */
    static deleteUser = async (userData) => {
        try {
            if (!userData.account) {
                throw new Error("账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/deleteuser`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody({ account: userData.account }),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const data = await response.json();
            return data;
        } catch (error) {
            zlHint.Error("删除用户失败:", error);
            throw error;
        }
    };

    /**
     * 添加LDAP用户组
     * @param {Object} groupData - 用户组数据对象
     * @param {string} groupData.name - 组名称(必填)
     * @param {string} groupData.account - 组账号(必填)
     * @param {string[]} groupData.listmemberaccount - 组成员账号列表(必填)
     * @returns {Promise<Object>} 返回添加用户组的结果，类型：EntryDataReturn
     */
    static addGroup = async (groupData) => {
        try {
            const response = await fetch(`${LdapApi.BASE_URL}/ldap/addgroup`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(groupData),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const data = await response.json();
            return data;
        } catch (error) {
            zlHint.Error("添加用户组失败:", error);
            throw error;
        }
    };

    /**
     * 修改LDAP用户组
     * @param {Object} groupData - 用户组数据对象
     * @param {string} groupData.account - 组账号(必填)
     * @param {string} [groupData.mail] - 邮箱(可选)
     * @param {string[]} [groupData.listmemberaccount] - 组成员账号列表(可选)
     * @param {string} [groupData.name] - 组名称(可选)
     * @returns {Promise<Object>} 返回修改用户组的结果，类型：EntryDataReturn
     */
    static modifyGroup = async (groupData) => {
        try {
            if (!groupData.account) {
                throw new Error("组账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/modifygroup`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(groupData),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const data = await response.json();
            return data;
        } catch (error) {
            zlHint.Error("修改用户组失败:", error);
            throw error;
        }
    };

    /**
     * 删除LDAP用户组
     * @param {Object} groupData - 用户组数据对象
     * @param {string} groupData.account - 组账号(必填)
     * @returns {Promise<Object>} 返回删除用户组的结果
     */
    static deleteGroup = async (groupData) => {
        try {
            if (!groupData.account) {
                throw new Error("组账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/deletegroup`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody({ account: groupData.account }),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const data = await response.json();
            return data;
        } catch (error) {
            zlHint.Error("删除用户组失败:", error);
            throw error;
        }
    };

    /**
     * 添加成员到LDAP用户组
     * @param {Object} data - 数据对象
     * @param {string} data.groupaccount - 组账号(必填)
     * @param {string[]} data.listmemberaccount - 要添加的成员账号列表(必填)
     * @returns {Promise<Object>} 返回操作结果
     */
    static addMembersToGroup = async (data) => {
        try {
            if (!data.groupaccount) {
                throw new Error("组账号不能为空");
            }
            if (!data.listmemberaccount || !Array.isArray(data.listmemberaccount)) {
                throw new Error("成员账号列表不能为空且必须是数组");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/addmemberstogroup`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(data),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("添加成员到用户组失败:", error);
            throw error;
        }
    };

    /**
     * 从LDAP用户组中移除成员
     * @param {Object} data - 数据对象
     * @param {string} data.groupaccount - 组账号(必填)
     * @param {string[]} data.listmemberaccount - 要移除的成员账号列表(必填)
     * @returns {Promise<Object>} 返回操作结果
     */
    static removeMembersFromGroup = async (data) => {
        try {
            if (!data.groupaccount) {
                throw new Error("组账号不能为空");
            }
            if (!data.listmemberaccount || !Array.isArray(data.listmemberaccount)) {
                throw new Error("成员账号列表不能为空且必须是数组");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/removemembersfromgroup`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(data),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("从用户组移除成员失败:", error);
            throw error;
        }
    };

    /**
     * 获取LDAP条目信息
     * @param {Object} data - 数据对象
     * @param {string} data.account - 账号(必填)
     * @returns {Promise<Object>} 返回条目信息，类型：EntryDataReturn
     */
    static getEntry = async (data) => {
        try {
            if (!data.account) {
                throw new Error("账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/getentry`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody({ account: data.account }),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("获取条目信息失败:", error);
            throw error;
        }
    };

    /**
     * 判断是否为LDAP管理员
     * @param {Object} data - 数据对象
     * @param {string} data.account - 账号(必填)
     * @returns {Promise<boolean>} 返回是否为管理员
     */
    static isAdmin = async (data) => {
        try {
            if (!data.account) {
                throw new Error("账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/isadmin`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody({ account: data.account }),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("判断是否为管理员失败:", error);
            throw error;
        }
    };

    /**
     * 修改LDAP用户密码
     * @param {Object} data - 数据对象
     * @param {string} data.account - 账号(必填)
     * @param {string} data.oldvalue - 旧密码(必填)
     * @param {string} data.newvalue - 新密码(必填)
     * @returns {Promise<Object>} 返回操作结果
     */
    static changePassword = async (data) => {
        try {
            if (!data.account || !data.oldvalue || !data.newvalue) {
                throw new Error("账号、旧密码和新密码不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/changepassword`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(data),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("修改密码失败:", error);
            throw error;
        }
    };

    /**
     * 重置LDAP用户密码
     * @param {Object} data - 数据对象
     * @param {string} data.account - 账号(必填)
     * @returns {Promise<string>} 返回重置后的密码
     */
    static setPassword = async (data) => {
        try {
            if (!data.account) {
                throw new Error("账号不能为空");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/setpassword`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody({ account: data.account }),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("重置密码失败:", error);
            throw error;
        }
    };

    /**
     * 设置LDAP用户状态(启用/禁用)
     * @param {Object} data - 数据对象
     * @param {string} data.account - 账号(必填)
     * @param {string} data.enable - 状态值(必填)："0"表示禁用，"1"表示启用
     * @returns {Promise<Object>} 返回操作结果
     */
    static setUserState = async (data) => {
        try {
            if (!data.account) {
                throw new Error("账号不能为空");
            }
            if (data.enable !== "0" && data.enable !== "1") {
                throw new Error("状态值必须为\"0\"(禁用)或\"1\"(启用)");
            }

            const response = await fetch(`${LdapApi.BASE_URL}/ldap/setuserstate`, {
                method: "POST",
                headers: LdapApi.getHeaders(),
                body: LdapApi.getBody(data),
            });

            // if (!response.ok) {
            //     throw new Error(`HTTP error! status: ${response.status}`);
            // }

            const responseData = await response.json();
            return responseData;
        } catch (error) {
            zlHint.Error("设置用户状态失败:", error);
            throw error;
        }
    };
}

await LdapApi.loadSMcrypto(); 
