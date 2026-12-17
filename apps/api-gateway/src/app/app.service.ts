import { HttpService } from '@nestjs/axios';
import { Injectable } from '@nestjs/common';
import { AxiosRequestConfig } from 'axios';
import { Request, Response } from 'express';

@Injectable()
export class AppService {
  constructor(private readonly httpService: HttpService) {}

  async check(req: Request, res: Response): Promise<any> {
    console.log('[API] main.start');
    const config: AxiosRequestConfig = {
      headers: req.headers,
      params: req.query,
    };
    const url = `http://auth-service:3000${req.url.replace('/auth', '')}`;

    const response = await this.httpService.axiosRef.request({
      method: req.method,
      url,
      data: req.body,
      ...config,

      maxRedirects: 0,
      validateStatus: () => true,

    });
    console.log('[API] main.end');
    if (response.headers.location) {
      res.setHeader('Location', response.headers.location);
    }

    if (response.headers['set-cookie']) {
      res.setHeader('Set-Cookie', response.headers['set-cookie']);
    }


    return res.status(response.status).send(response.data);
  }
}
