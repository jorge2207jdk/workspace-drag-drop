import { AuthDto } from './dto/auth.dto';
import { AuthService } from './auth.service';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    register(body: AuthDto): Promise<any>;
    login(body: AuthDto): Promise<any>;
    getProfile(req: any): any;
}
